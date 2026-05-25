const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { exec } = require('child_process');

const ENV_PATH = path.join(__dirname, '.env');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function openUrl(url) {
  // Simple command to open default browser on Windows
  exec(`start "" "${url}"`, (err) => {
    if (err) {
      console.log(`[INFO] Could not open browser automatically. Please visit: ${url}`);
    }
  });
}

function prompt(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function runWizard() {
  console.clear();
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`🦉       MAILWISE GOOGLE OAUTH 2.0 CONFIGURATION WIZARD  `);
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`\nThis interactive wizard will guide you through creating your Google Cloud Console`);
  console.log(`credentials and automatically configure your MailWise local server environment.\n`);
  
  await prompt('👉 Press [ENTER] to begin...');

  // STEP 1: Enable API
  console.clear();
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`STEP 1: Create a Project & Enable Gmail API`);
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`\n1. Log in to Google Cloud Console.`);
  console.log(`2. Create a new project named "MailWise".`);
  console.log(`3. Enable the "Gmail API" for your project.`);
  console.log(`\nWe will now open the Gmail API Library page in your default browser...`);
  
  await sleep(1500);
  openUrl('https://console.cloud.google.com/apis/library/gmail.googleapis.com');
  
  await prompt('\n👉 Once you have enabled the Gmail API, press [ENTER] to continue...');

  // STEP 2: Consent Screen
  console.clear();
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`STEP 2: Configure the OAuth Consent Screen`);
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`\n1. Select "External" User Type and click Create.`);
  console.log(`2. Enter App Name: "MailWise" and enter your support emails.`);
  console.log(`3. Under "Scopes", add:`);
  console.log(`   - .../auth/userinfo.email`);
  console.log(`   - .../auth/userinfo.profile`);
  console.log(`   - https://www.googleapis.com/auth/gmail.readonly (Gmail read-only)`);
  console.log(`4. Under "Test Users", add your personal Gmail email address (required for testing).`);
  console.log(`\nWe will now open the OAuth Consent Screen configuration page...`);
  
  await sleep(1500);
  openUrl('https://console.cloud.google.com/apis/credentials/consent');

  await prompt('\n👉 Once you have configured the consent screen and test users, press [ENTER] to continue...');

  // STEP 3: Create Credentials
  console.clear();
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`STEP 3: Create Web Application OAuth 2.0 Credentials`);
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`\n1. Click "+ Create Credentials" > "OAuth Client ID".`);
  console.log(`2. Select Application Type: "Web Application".`);
  console.log(`3. Add the following Redirect Endpoints exactly:`);
  console.log(`\n   Authorized JavaScript Origins:`);
  console.log(`     - http://localhost:5000`);
  console.log(`     - http://localhost:5173`);
  console.log(`\n   Authorized Redirect URIs:`);
  console.log(`     - http://localhost:5000/api/auth/google/callback`);
  console.log(`\nWe will now open the Credentials page to let you create it...`);
  
  await sleep(1500);
  openUrl('https://console.cloud.google.com/apis/credentials');

  await prompt('\n👉 Click "Create" on Google Cloud. Once you see your Client ID and Client Secret, press [ENTER] to continue...');

  // STEP 4: Input credentials
  console.clear();
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`STEP 4: Hook Credentials into local MailWise Environment`);
  console.log(`═════════════════════════════════════════════════════════`);
  
  const clientId = await prompt('\n🔑 Paste your GOOGLE CLIENT ID here:\n> ');
  const clientSecret = await prompt('\n🔑 Paste your GOOGLE CLIENT SECRET here:\n> ');

  if (!clientId.trim() || !clientSecret.trim()) {
    console.log('\n❌ Error: Credentials cannot be empty. Please restart the wizard.');
    rl.close();
    return;
  }

  // Read current .env
  if (!fs.existsSync(ENV_PATH)) {
    console.log(`\n❌ Error: .env file not found at ${ENV_PATH}. Please make sure you are running this inside the server folder.`);
    rl.close();
    return;
  }

  let envContent = fs.readFileSync(ENV_PATH, 'utf8');

  // Replace values
  envContent = envContent.replace(/GOOGLE_CLIENT_ID=([^\r\n]*)/, `GOOGLE_CLIENT_ID=${clientId.trim()}`);
  envContent = envContent.replace(/GOOGLE_CLIENT_SECRET=([^\r\n]*)/, `GOOGLE_CLIENT_SECRET=${clientSecret.trim()}`);

  fs.writeFileSync(ENV_PATH, envContent, 'utf8');

  console.clear();
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`🎉 SUCCESS! MAILWISE ENVIRONMENT CONFIGURED SUCCESSFULLY!`);
  console.log(`═════════════════════════════════════════════════════════`);
  console.log(`\nYour unique Google OAuth 2.0 Credentials have been written to server/.env.\n`);
  console.log(`🚀 What to do next:`);
  console.log(`1. Stop and restart your backend server terminal (run "npm run dev").`);
  console.log(`2. Open http://localhost:5173/ in your browser.`);
  console.log(`3. Click "Continue with Google" to log in with your actual Gmail account.`);
  console.log(`4. Enjoy real-time categorization and academic deliverables tracking!\n`);
  
  rl.close();
}

runWizard().catch(err => {
  console.error('[WIZARD ERROR]', err);
  rl.close();
});
