# Setting up the Zai Labs CRM on Hostinger

Your website keeps working during all of this. Enquiries are not saved until step 4 is done, so finish the setup in one go.

You need PHP 8.1 or newer. In hPanel, check it under Advanced > PHP Configuration.

## 1. Upload the website

Upload and extract `zailabs-deploy.zip` into `public_html`, as usual. It now includes a `crm` folder and `enquiry.php`.

## 2. Create the database

1. In hPanel, open Databases > Management (MySQL Databases).
2. Create a new database with a new user and a long password.
3. Note the full database name and user name. Hostinger adds a prefix, such as `u123456789_crm`.

## 3. Add the settings file

This file holds your database password. It must sit **next to** `public_html`, not inside it.

1. In File Manager, open the folder that contains `public_html`.
2. Create a file there called `zl-crm-config.php`.
3. Paste this in and fill in your own values:

```php
<?php
return [
    'db_host' => 'localhost',
    'db_name' => 'PUT THE FULL DATABASE NAME HERE',
    'db_user' => 'PUT THE FULL USER NAME HERE',
    'db_pass' => 'PUT THE DATABASE PASSWORD HERE',

    // Make up at least 30 random letters and numbers. Never change it later,
    // or two-step sign-in and recovery codes stop working.
    'secret' => 'PUT YOUR LONG RANDOM SECRET HERE',

    // false: email and password are enough to sign in.
    // true: also ask for a code from your phone, which is safer.
    'two_step' => false,

    // The address that enquiry alerts are sent from. Choose who receives them in the CRM, under Settings.
    'notify_from' => 'no-reply@zailabs.co.in',

    // Only for a lost password. See the end of this guide.
    'allow_reset' => false,
];
```

Never send this file to anyone, put it in GitHub, or paste it into a chat.

## 4. Create your account

1. Open `https://zailabs.co.in/crm/`.
2. Enter the secret from the settings file, your name, email and a new password.
3. Sign in.

The password is the only thing protecting your customers' details, so make it long and use it nowhere else. A password manager can create one.

To add two-step sign-in later, set `'two_step' => true`. At your next sign-in, the CRM shows a key to add to an authenticator app and 8 recovery codes to save.

## 5. Bring in your old enquiries

1. In the Google Sheet, choose File > Download > Comma-separated values.
2. In the CRM, open Settings and choose that file.
3. Check the columns and dates, then press Import.

## 6. Test it

1. Send one enquiry through the contact form and one through the chat.
2. Check that both appear in the CRM.

## Email alerts for new enquiries

In the CRM, open Settings > Email alerts. Add up to 5 addresses, one on each line, then choose **Save and send a test email**. Look in Spam the first time, and mark the message as not spam.

Each alert holds the customer's contact details and project, with buttons to call, email or WhatsApp them. Pressing Reply writes to the customer. An enquiry is always saved in the CRM, even if its email cannot be sent.

Until you save that screen, the CRM uses the addresses in an optional file called `zl-crm-alerts.php`, next to `zl-crm-config.php`:

```php
<?php
return ['first@example.com', 'second@example.com'];
```

## Automatic emails

Settings > Automatic emails has two switches:

- **Reply to each new enquiry.** The customer gets one email a day at most. Their answers go to the email under Company details.
- **Morning plan.** Lists new enquiries, follow-ups, tasks and overdue invoices. It goes to the people who get enquiry alerts, and is skipped on days with nothing to do. It needs a cron job. Hostinger uses UTC, so 02:30 is 8:00 am in India:

```
30 2 * * *  /usr/bin/php /home/YOUR-USER/domains/zailabs.co.in/public_html/crm/daily.php
```

## Quotes, invoices and projects

- Before the first invoice, open Settings > Company details and fill in **How to pay**.
- Open a lead and choose **New quote** or **New invoice**, or use the Billing tab. A draft can be edited. After you send it, it is locked.
- The customer gets a private link. They can save it as a PDF, and accept or decline a quote there. Accepting moves the lead to Won.
- Won leads appear under Projects, with tasks and a deadline.

## Team

In Settings > Team, add a person and send them the link you are shown. They choose their own password. The link works once, for 7 days. Members cannot delete leads, download backups or change settings.

## 7. Turn on the daily backup

In hPanel, open Advanced > Cron Jobs and add a job that runs once a day:

```
/usr/bin/php /home/YOUR-USER/domains/zailabs.co.in/public_html/crm/backup.php
```

Use the path that File Manager shows for your account. Backups go to a `zl-crm-backups` folder next to `public_html`, and the newest 30 are kept. They are on the same server, so also download one from Settings now and then.

To restore a backup, open phpMyAdmin, choose an empty database and import the file.

## Seeing where enquiries come from

The CRM records whether a visitor came from Google, Instagram and so on. Apps often hide this, so add the source to links you share:

- Instagram bio: `https://zailabs.co.in/?utm_source=instagram`
- WhatsApp status: `https://zailabs.co.in/?utm_source=whatsapp`

Results are on the Dashboard, under "Results by source".

## Updating the CRM later

Download a backup from Settings first, then upload the new zip. The database updates itself the next time you open the CRM.

## If you lose your password or your phone

- **Lost phone (only with two-step on):** sign in with your password and one recovery code.
- **Lost password, or no codes left:** set `'allow_reset' => true` in the settings file, then open `/crm/`. Enter the secret, your email and a new password. Set it back to `false` straight away.
