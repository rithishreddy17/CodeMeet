# EmailJS Setup for Contact Us Page

This guide will help you configure EmailJS for the Contact Us page.

## Steps to Configure EmailJS

### 1. Create an EmailJS Account
- Go to [https://www.emailjs.com/](https://www.emailjs.com/)
- Sign up for a free account

### 2. Add an Email Service
- After logging in, go to **Email Services**
- Click **Add New Service**
- Choose your email provider (Gmail, Outlook, etc.)
- Follow the instructions to connect your email
- Copy the **Service ID** (you'll need this)

### 3. Create an Email Template
- Go to **Email Templates**
- Click **Create New Template**
- **IMPORTANT: Configure the "To" email field** to your email where you want to receive messages
- **IMPORTANT: Configure the "Reply-To" field** to `{{reply_to}}` so you can reply directly to users
- Use the following variables in your template:
  - `{{from_name}}` - Sender's name
  - `{{from_email}}` - Sender's email
  - `{{reply_to}}` - Reply-to email (should be same as from_email)
  - `{{subject}}` - Email subject
  - `{{message}}` - Email message
  - `{{to_name}}` - Recipient name (e.g., "CodeMeet Team")

#### Template Configuration:
```
To Email: your-email@example.com (your actual email)
Reply-To: {{reply_to}}
From Name: CodeMeet Contact Form
Subject: Contact Form: {{subject}}
```

#### Example Template Body:
```
New message from CodeMeet Contact Form

From: {{from_name}} <{{from_email}}>
Subject: {{subject}}

Message:
{{message}}

---
This email was sent from the CodeMeet Contact Form.
You can reply directly to this email to respond to {{from_name}}.
```

- Save the template and copy the **Template ID**

### 4. Get Your Public Key
- Go to **Account** > **General**
- Find your **Public Key** (also called User ID)
- Copy this key

### 5. Update Environment Variables
- Open `Frontend/.env` file
- Replace the placeholder values with your actual keys:

```env
VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
VITE_EMAILJS_PUBLIC_KEY=your_public_key_here
```

### 6. Restart Development Server
- Stop your frontend dev server (Ctrl+C)
- Run `npm run dev` again
- The Contact Us form should now work!

## Testing the Contact Form

1. Navigate to `/contact` in your browser
2. Fill out the form with test data
3. Click "Send Message"
4. Check your configured email inbox for the message

## Troubleshooting

### "Email service is not configured" Error
- Make sure you've replaced the placeholder values in `.env`
- Restart your dev server after updating `.env`
- Check that all three keys are correct

### Email Not Received
- Check your EmailJS dashboard for sent emails
- Verify your email service is properly connected
- Check spam/junk folder
- Make sure the template variables match exactly

### CORS Errors
- EmailJS automatically handles CORS, but if you see errors:
  - Check your EmailJS service is active
  - Verify your Public Key is correct

### Reply-To Not Working
- **Important**: Emails are sent FROM your configured email service (e.g., Gmail), not from the user's email
- This is normal behavior - you cannot send emails "from" arbitrary addresses
- The `reply_to` field ensures when you click "Reply", it goes to the user's email
- Make sure you've set the "Reply-To" field in your EmailJS template to `{{reply_to}}`
- The user's email will appear in the email body as `{{from_email}}`

## Free Tier Limits
- EmailJS free tier includes:
  - 200 emails per month
  - 2 email services
  - Unlimited templates

For higher limits, consider upgrading to a paid plan.

## Security Notes
- Never commit your actual `.env` file to Git
- Use `.env.example` as a template
- Public keys are safe to expose (they're meant to be public)
- Service ID and Template ID are also safe to expose

## Need Help?
- EmailJS Documentation: https://www.emailjs.com/docs/
- CodeMeet Issues: Create an issue in the repository
