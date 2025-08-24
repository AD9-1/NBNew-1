import { db } from "../db";
import { emergencyAlerts, users, assessments } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface EmergencyEmailData {
  userFirstName: string;
  userLastName: string;
  userEmail: string;
  assessmentType: string;
  score: number;
  riskLevel: string;
  emergencyContactName: string;
  emergencyContactEmail: string;
  emergencyContactRelation: string;
  timestamp: Date;
}

export class EmailService {
  private async sendEmail(to: string, subject: string, htmlContent: string, textContent: string) {
    // In a real implementation, you would use a service like SendGrid, AWS SES, or Nodemailer
    // For now, we'll simulate the email sending and log it
    console.log('📧 EMERGENCY EMAIL ALERT');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Content:', textContent);
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In production, you would integrate with an actual email service:
    /*
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    
    const msg = {
      to: to,
      from: process.env.FROM_EMAIL,
      subject: subject,
      text: textContent,
      html: htmlContent,
    };
    
    await sgMail.send(msg);
    */
    
    return true;
  }

  async sendEmergencyAlert(alertData: EmergencyEmailData) {
    const subject = `🚨 URGENT: Performance Wellness Alert for ${alertData.userFirstName} ${alertData.userLastName}`;
    
    const textContent = `
URGENT PERFORMANCE WELLNESS ALERT

This is an automated emergency notification from NeuroBridge Performance Wellness Platform.

PERSON REQUIRING IMMEDIATE ATTENTION:
Name: ${alertData.userFirstName} ${alertData.userLastName}
Email: ${alertData.userEmail}
Assessment Date: ${alertData.timestamp.toLocaleString()}

CRISIS DETAILS:
Assessment Type: ${alertData.assessmentType}
Score: ${alertData.score}
Risk Level: ${alertData.riskLevel.toUpperCase()}

${alertData.riskLevel === 'high' ? `
⚠️  HIGH RISK INDICATORS DETECTED ⚠️

This individual has scored in the severe range on a standardized performance wellness assessment. 
Immediate intervention may be required.

RECOMMENDED IMMEDIATE ACTIONS:
1. Contact ${alertData.userFirstName} immediately via phone or in person
2. Assess for immediate safety and wellness concerns
3. Consider professional support services if urgent intervention is needed
4. Provide crisis resources and professional wellness consultation referrals
5. Stay with the person until professional help is available

CRISIS RESOURCES:
• National Suicide Prevention Lifeline: 988
• Crisis Text Line: Text HOME to 741741
• Emergency Services: 911
` : `
MODERATE TO HIGH RISK DETECTED

This individual requires prompt attention and support. Please reach out within 24 hours.

RECOMMENDED ACTIONS:
1. Contact ${alertData.userFirstName} to check on their wellbeing
2. Encourage professional performance wellness consultation
3. Provide emotional support and crisis resources if needed
4. Monitor for worsening performance indicators
`}

Dear ${alertData.emergencyContactName},

You are receiving this notification because you are listed as the emergency contact for ${alertData.userFirstName} ${alertData.userLastName} on the NeuroBridge performance wellness platform.

Based on a recent performance wellness assessment, ${alertData.userFirstName} may require immediate support and intervention. Please reach out to them as soon as possible.

This notification is sent automatically when someone scores in the severe range on standardized performance wellness screening tools. While these assessments are not diagnostic, they indicate a significant level of concern that warrants immediate attention.

Your quick response could be crucial in providing the support ${alertData.userFirstName} needs during this difficult time.

If you believe ${alertData.userFirstName} is in immediate danger, please contact emergency services (911) immediately.

For performance wellness crisis support:
• National Suicide Prevention Lifeline: 988
• Crisis Text Line: Text HOME to 741741

Thank you for being a trusted contact for ${alertData.userFirstName}.

Best regards,
NeuroBridge Performance Wellness Team

---
This is an automated message from NeuroBridge Performance Wellness Platform.
If you have questions about this alert, please contact our wellness support team.
Time sent: ${new Date().toISOString()}
    `;

    const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
      <div style="background-color: #dc2626; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">🚨 URGENT MENTAL HEALTH CRISIS ALERT</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px;">Immediate Attention Required</p>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <div style="border-left: 4px solid #dc2626; padding-left: 20px; margin-bottom: 30px;">
          <h2 style="color: #1f2937; margin: 0 0 10px 0;">Person Requiring Attention</h2>
          <p style="margin: 5px 0; color: #374151;"><strong>Name:</strong> ${alertData.userFirstName} ${alertData.userLastName}</p>
          <p style="margin: 5px 0; color: #374151;"><strong>Email:</strong> ${alertData.userEmail}</p>
          <p style="margin: 5px 0; color: #374151;"><strong>Assessment Date:</strong> ${alertData.timestamp.toLocaleString()}</p>
        </div>

        <div style="background-color: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
          <h3 style="color: #dc2626; margin: 0 0 15px 0;">Crisis Details</h3>
          <p style="margin: 5px 0; color: #991b1b;"><strong>Assessment:</strong> ${alertData.assessmentType}</p>
          <p style="margin: 5px 0; color: #991b1b;"><strong>Score:</strong> ${alertData.score}</p>
          <p style="margin: 5px 0; color: #991b1b;"><strong>Risk Level:</strong> <span style="background: #dc2626; color: white; padding: 2px 8px; border-radius: 4px; font-weight: bold;">${alertData.riskLevel.toUpperCase()}</span></p>
        </div>

        <div style="background-color: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
          <h3 style="color: #d97706; margin: 0 0 15px 0;">Immediate Actions Required</h3>
          <ol style="color: #92400e; line-height: 1.6;">
            <li>Contact ${alertData.userFirstName} immediately via phone or in person</li>
            <li>Assess for immediate safety and suicidal ideation</li>
            <li>Consider emergency services if imminent danger exists</li>
            <li>Provide crisis resources and professional mental health referrals</li>
            <li>Stay with the person until professional help is available</li>
          </ol>
        </div>

        <div style="background-color: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
          <h3 style="color: #0369a1; margin: 0 0 15px 0;">Crisis Resources</h3>
          <ul style="color: #1e40af; line-height: 1.6;">
            <li><strong>National Suicide Prevention Lifeline:</strong> 988</li>
            <li><strong>Crisis Text Line:</strong> Text HOME to 741741</li>
            <li><strong>Emergency Services:</strong> 911</li>
          </ul>
        </div>

        <div style="border-top: 1px solid #e5e7eb; padding-top: 20px;">
          <p style="color: #374151; line-height: 1.6;">
            Dear ${alertData.emergencyContactName},<br><br>
            You are receiving this notification because you are listed as the emergency contact for 
            ${alertData.userFirstName} ${alertData.userLastName} on the NeuroBridge mental health platform.
            <br><br>
            Based on a recent mental health assessment, ${alertData.userFirstName} may require immediate 
            support and intervention. Please reach out to them as soon as possible.
            <br><br>
            Your quick response could be crucial in providing the support ${alertData.userFirstName} needs 
            during this difficult time.
          </p>
        </div>

        <div style="background-color: #f3f4f6; border-radius: 8px; padding: 15px; margin-top: 30px; text-align: center;">
          <p style="color: #6b7280; margin: 0; font-size: 14px;">
            This is an automated message from NeuroBridge Mental Health Platform.<br>
            Time sent: ${new Date().toISOString()}
          </p>
        </div>
      </div>
    </div>
    `;

    const emailSent = await this.sendEmail(
      alertData.emergencyContactEmail,
      subject,
      htmlContent,
      textContent
    );

    return emailSent;
  }

  async logEmergencyAlert(
    userId: string,
    assessmentId: number,
    alertType: string,
    severity: string,
    emergencyContactEmail: string,
    triggerData: any,
    emailSent: boolean
  ) {
    const [alert] = await db
      .insert(emergencyAlerts)
      .values({
        userId,
        assessmentId,
        alertType,
        severity,
        emergencyContactEmail,
        emailSent,
        emailSentAt: emailSent ? new Date() : null,
        triggerData,
      })
      .returning();

    return alert;
  }

  async processAssessmentAlert(userId: string, assessmentData: {
    id: number;
    type: string;
    score: number;
    riskLevel: string;
    responses: any;
  }) {
    // Only send alerts for high risk assessments
    if (assessmentData.riskLevel !== 'high') {
      return null;
    }

    // Get user and emergency contact information
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      console.error('User not found:', userId);
      return null;
    }
    
    if (!user.emergencyContactEmail) {
      console.error('No emergency contact email found for user:', userId);
      // For demo purposes, use user's email as fallback
      user.emergencyContactEmail = user.email || 'demo@example.com';
      user.emergencyContactName = user.emergencyContactName || 'Emergency Contact';
      user.emergencyContactRelation = user.emergencyContactRelation || 'Contact';
    }

    const emailData: EmergencyEmailData = {
      userFirstName: user.firstName || 'Unknown',
      userLastName: user.lastName || 'User',
      userEmail: user.email || 'Unknown',
      assessmentType: assessmentData.type.toUpperCase(),
      score: assessmentData.score,
      riskLevel: assessmentData.riskLevel,
      emergencyContactName: user.emergencyContactName || 'Emergency Contact',
      emergencyContactEmail: user.emergencyContactEmail,
      emergencyContactRelation: user.emergencyContactRelation || 'Contact',
      timestamp: new Date(),
    };

    // Send emergency email
    const emailSent = await this.sendEmergencyAlert(emailData);

    // Log the alert
    const alert = await this.logEmergencyAlert(
      userId,
      assessmentData.id,
      'high_risk_assessment',
      'high',
      user.emergencyContactEmail,
      {
        assessmentType: assessmentData.type,
        score: assessmentData.score,
        riskLevel: assessmentData.riskLevel,
        responses: assessmentData.responses,
      },
      emailSent
    );

    return alert;
  }
}