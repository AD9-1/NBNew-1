import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { storage } from "../storage";

// Lightweight Stripe API integration using fetch
class StripeAPI {
  private static baseUrl = 'https://api.stripe.com/v1';
  private static apiKey = process.env.STRIPE_SECRET_KEY;

  static async request(endpoint: string, method: string = 'GET', data?: any) {
    if (!this.apiKey) {
      throw new Error('STRIPE_SECRET_KEY environment variable is required');
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    let body;
    if (data && method !== 'GET') {
      body = new URLSearchParams(data).toString();
    }

    const response = await fetch(url, {
      method,
      headers,
      body,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Stripe API error: ${error}`);
    }

    return response.json();
  }

  static async createCustomer(params: any) {
    return this.request('/customers', 'POST', params);
  }

  static async createSubscription(params: any) {
    return this.request('/subscriptions', 'POST', {
      ...params,
      'expand[]': 'latest_invoice.payment_intent',
    });
  }

  static async retrieveSubscription(id: string) {
    return this.request(`/subscriptions/${id}`);
  }

  static async updateSubscription(id: string, params: any) {
    return this.request(`/subscriptions/${id}`, 'POST', params);
  }

  static async createBillingPortalSession(params: any) {
    return this.request('/billing_portal/sessions', 'POST', params);
  }
}

export class StripeService {
  /**
   * Create or retrieve Stripe customer for user
   */
  static async getOrCreateCustomer(userId: string, email: string, name?: string): Promise<string> {
    try {
      // Check if user already has a Stripe customer ID
      const user = await storage.getUser(userId);
      if (user?.stripeCustomerId) {
        return user.stripeCustomerId;
      }

      // Create new Stripe customer
      const customer = await StripeAPI.createCustomer({
        email,
        name: name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
        'metadata[userId]': userId
      });

      // Update user with Stripe customer ID
      await db
        .update(users)
        .set({ 
          stripeCustomerId: customer.id,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));

      return customer.id;
    } catch (error) {
      console.error("Error creating Stripe customer:", error);
      throw new Error("Failed to create payment customer");
    }
  }

  /**
   * Create Premium subscription for user
   */
  static async createPremiumSubscription(
    userId: string, 
    priceId: string = "price_premium_monthly"
  ): Promise<{
    subscriptionId: string;
    clientSecret: string;
    customerId: string;
  }> {
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Get or create Stripe customer
      const customerId = await this.getOrCreateCustomer(
        userId, 
        user.email!, 
        `${user.firstName || ''} ${user.lastName || ''}`.trim()
      );

      // Check if user already has an active subscription
      if (user.stripeSubscriptionId) {
        try {
          const existingSubscription = await StripeAPI.retrieveSubscription(user.stripeSubscriptionId);
          if (existingSubscription.status === 'active') {
            return {
              subscriptionId: existingSubscription.id,
              clientSecret: existingSubscription.latest_invoice?.payment_intent?.client_secret || '',
              customerId
            };
          }
        } catch (error) {
          console.log("Existing subscription not found, creating new one");
        }
      }

      // Create new subscription
      const subscription = await StripeAPI.createSubscription({
        customer: customerId,
        'items[0][price]': priceId,
        payment_behavior: 'default_incomplete',
        'payment_settings[save_default_payment_method]': 'on_subscription',
        'metadata[userId]': userId,
        'metadata[tier]': 'premium'
      });

      // Update user record
      await db
        .update(users)
        .set({
          stripeSubscriptionId: subscription.id,
          subscriptionTier: 'premium',
          subscriptionStatus: 'active',
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));

      const clientSecret = subscription.latest_invoice?.payment_intent?.client_secret || '';

      return {
        subscriptionId: subscription.id,
        clientSecret,
        customerId
      };
    } catch (error) {
      console.error("Error creating subscription:", error);
      throw new Error("Failed to create premium subscription");
    }
  }

  /**
   * Get subscription status
   */
  static async getSubscriptionStatus(userId: string): Promise<{
    isActive: boolean;
    tier: string;
    status: string;
    currentPeriodEnd?: number;
    cancelAtPeriodEnd?: boolean;
  }> {
    try {
      const user = await storage.getUser(userId);
      if (!user?.stripeSubscriptionId) {
        return {
          isActive: false,
          tier: 'free',
          status: 'inactive'
        };
      }

      const subscription = await StripeAPI.retrieveSubscription(user.stripeSubscriptionId);
      
      return {
        isActive: subscription.status === 'active',
        tier: subscription.status === 'active' ? 'premium' : 'free',
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end
      };
    } catch (error) {
      console.error("Error getting subscription status:", error);
      return {
        isActive: false,
        tier: 'free',
        status: 'error'
      };
    }
  }

  /**
   * Cancel subscription
   */
  static async cancelSubscription(userId: string): Promise<boolean> {
    try {
      const user = await storage.getUser(userId);
      if (!user?.stripeSubscriptionId) {
        return false;
      }

      await StripeAPI.updateSubscription(user.stripeSubscriptionId, {
        cancel_at_period_end: true
      });

      // Update user status
      await db
        .update(users)
        .set({
          subscriptionStatus: 'cancelled',
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));

      return true;
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      return false;
    }
  }

  /**
   * Get billing portal URL
   */
  static async createBillingPortalSession(
    userId: string,
    returnUrl: string
  ): Promise<string> {
    try {
      const user = await storage.getUser(userId);
      if (!user?.stripeCustomerId) {
        throw new Error("No Stripe customer found");
      }

      const session = await StripeAPI.createBillingPortalSession({
        customer: user.stripeCustomerId,
        return_url: returnUrl,
      });

      return session.url;
    } catch (error) {
      console.error("Error creating billing portal session:", error);
      throw new Error("Failed to create billing portal session");
    }
  }

  /**
   * Handle Stripe webhooks (placeholder)
   */
  static async handleWebhook(body: string, signature: string): Promise<void> {
    // Placeholder for webhook handling
    console.log('Webhook received:', { body: body.substring(0, 100), signature });
  }

  /**
   * Get available pricing plans
   */
  static async getPricingPlans(): Promise<Array<{
    id: string;
    name: string;
    price: number;
    currency: string;
    interval: string;
    features: string[];
  }>> {
    return [
      {
        id: 'price_premium_monthly',
        name: 'Premium Monthly',
        price: 29.99,
        currency: 'usd',
        interval: 'month',
        features: [
          '30-Day Interactive Wellness Journey',
          'Unlimited AI Chat Support',
          'Conversational Mental Health Assessments',
          'Wearable Data Integration',
          'Priority Crisis Support',
          'Advanced Progress Tracking',
          'PDF Wellness Reports',
          'Family Monitoring (Coming Soon)'
        ]
      },
      {
        id: 'price_premium_yearly',
        name: 'Premium Yearly',
        price: 299.99,
        currency: 'usd',
        interval: 'year',
        features: [
          '30-Day Interactive Wellness Journey',
          'Unlimited AI Chat Support',
          'Conversational Mental Health Assessments',
          'Wearable Data Integration',
          'Priority Crisis Support',
          'Advanced Progress Tracking',
          'PDF Wellness Reports',
          'Family Monitoring (Coming Soon)',
          '2 Months Free!'
        ]
      }
    ];
  }
}