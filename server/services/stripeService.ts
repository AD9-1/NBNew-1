// Mock Stripe for now until package installation is fixed
interface MockStripe {
  customers: {
    create(params: any): Promise<any>;
  };
  subscriptions: {
    create(params: any): Promise<any>;
    retrieve(id: string): Promise<any>;
    update(id: string, params: any): Promise<any>;
  };
  webhooks: {
    constructEvent(body: string, signature: string, secret: string): any;
  };
  billingPortal: {
    sessions: {
      create(params: any): Promise<any>;
    };
  };
}

const mockStripe: MockStripe = {
  customers: {
    async create(params: any) {
      return { id: `cus_mock_${Date.now()}`, ...params };
    }
  },
  subscriptions: {
    async create(params: any) {
      return {
        id: `sub_mock_${Date.now()}`,
        status: 'active',
        current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
        latest_invoice: {
          payment_intent: {
            client_secret: `pi_mock_${Date.now()}_secret`
          }
        },
        ...params
      };
    },
    async retrieve(id: string) {
      return {
        id,
        status: 'active',
        current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
        cancel_at_period_end: false
      };
    },
    async update(id: string, params: any) {
      return { id, ...params };
    }
  },
  webhooks: {
    constructEvent(body: string, signature: string, secret: string) {
      return { type: 'mock_event', data: { object: {} } };
    }
  },
  billingPortal: {
    sessions: {
      async create(params: any) {
        return { url: 'https://billing.stripe.com/mock' };
      }
    }
  }
};

import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { storage } from "../storage";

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
      const customer = await mockStripe.customers.create({
        email,
        name: name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
        metadata: {
          userId: userId
        }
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
    priceId: string = "price_premium_monthly" // Default price ID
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
        const existingSubscription = await mockStripe.subscriptions.retrieve(user.stripeSubscriptionId);
        if (existingSubscription.status === 'active') {
          return {
            subscriptionId: existingSubscription.id,
            clientSecret: (existingSubscription.latest_invoice as Stripe.Invoice)?.payment_intent?.client_secret || '',
            customerId
          };
        }
      }

      // Create new subscription
      const subscription = await mockStripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
        metadata: {
          userId: userId,
          tier: 'premium'
        }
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

      const invoice = subscription.latest_invoice as Stripe.Invoice;
      const paymentIntent = invoice.payment_intent as Stripe.PaymentIntent;

      return {
        subscriptionId: subscription.id,
        clientSecret: paymentIntent.client_secret || '',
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

      const subscription = await mockStripe.subscriptions.retrieve(user.stripeSubscriptionId);
      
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

      await mockStripe.subscriptions.update(user.stripeSubscriptionId, {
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
   * Handle Stripe webhooks
   */
  static async handleWebhook(
    body: string,
    signature: string
  ): Promise<void> {
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    let event: Stripe.Event;
    
    try {
      event = mockStripe.webhooks.constructEvent(body, signature, endpointSecret!);
    } catch (err) {
      throw new Error(`Webhook signature verification failed.`);
    }

    switch (event.type) {
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await this.updateSubscriptionFromWebhook(subscription);
        break;
      }
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          const subscription = await mockStripe.subscriptions.retrieve(invoice.subscription as string);
          await this.updateSubscriptionFromWebhook(subscription);
        }
        break;
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          // Handle failed payment
          console.log(`Payment failed for subscription: ${invoice.subscription}`);
        }
        break;
      }
    }
  }

  /**
   * Update subscription status from webhook
   */
  private static async updateSubscriptionFromWebhook(subscription: Stripe.Subscription): Promise<void> {
    try {
      const userId = subscription.metadata.userId;
      if (!userId) return;

      const subscriptionStatus = subscription.status;
      const tier = subscriptionStatus === 'active' ? 'premium' : 'free';

      await db
        .update(users)
        .set({
          subscriptionTier: tier,
          subscriptionStatus: subscriptionStatus,
          subscriptionExpiresAt: new Date(subscription.current_period_end * 1000),
          updatedAt: new Date()
        })
        .where(eq(users.id, userId));

    } catch (error) {
      console.error("Error updating subscription from webhook:", error);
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

      const session = await mockStripe.billingPortal.sessions.create({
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
    // For now, return hardcoded plans. In production, you'd fetch from Stripe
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