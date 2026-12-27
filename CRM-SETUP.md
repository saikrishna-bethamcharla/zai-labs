# Setting up the Zai Labs CRM on Hostinger

Your website keeps working during all of this. Until the CRM is ready, enquiries go to the Google Sheet as before.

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

    // Ask for a code from your phone at sign-in. With false, anyone who gets
    // your password can open every customer's details.
    'two_step' => true,

    // Where to email you about new enquiries. Leave notify_to empty for no emails.
    'notify_to' => '',
    'notify_from' => 'no-reply@zailabs.co.in',

    // Only for a lost password. See the end of this guide.
    'allow_reset' => false,
];
```

Never send this file to anyone, put it in GitHub, or paste it into a chat.

## 4. Create your account

1. Open `https://zailabs.co.in/crm/`.
2. Enter the secret from the settings file, your name, email and a new password.
3. Sign in and add the setup key to an authenticator app, such as Google Authenticator.
4. Save the 8 recovery codes somewhere safe.

With `'two_step' => false`, steps 3 and 4 are skipped. If you switch it on later, the CRM asks you to set it up at your next sign-in.

## 5. Bring in your old enquiries

1. In the Google Sheet, choose File > Download > Comma-separated values.
2. In the CRM, open Settings and choose that file.
3. Check the columns and dates, then press Import.

## 6. Test it

1. Send one enquiry through the contact form and one through the chat.
2. Check that both appear in the CRM **and** in the Google Sheet.

## 7. Turn on the daily backup

In hPanel, open Advanced > Cron Jobs and add a job that runs once a day:

```
/usr/bin/php /home/YOUR-USER/domains/zailabs.co.in/public_html/crm/backup.php
```

Use the path that File Manager shows for your account. Backups go to a `zl-crm-backups` folder next to `public_html`, and the newest 30 are kept. They are on the same server, so also download one from Settings now and then.

To restore a backup, open phpMyAdmin, choose an empty database and import the file.

## 8. Stop using the Google Sheet

Wait two weeks. If every enquiry in the Sheet is also in the CRM, change this line in `js/enquiry.js`:

```js
const ZL_SHEET = '';
```

The `?v=` number on `enquiry.js` must go up in every page at the same time, so that browsers load the new file. Update the privacy page too, because it mentions the Google Sheet.

## If you lose your password or your phone

- **Lost phone:** sign in with your password and one recovery code.
- **Lost password, or no codes left:** set `'allow_reset' => true` in the settings file, then open `/crm/`. Enter the secret, your email and a new password. Set it back to `false` straight away.
