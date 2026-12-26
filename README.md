# SQE tracker with MongoDB sync

1. MongoDB Atlas (cloud.mongodb.com): create a free cluster.
   - Database Access: add a user with a strong password (read and write).
   - Network Access: allow 0.0.0.0/0 (Vercel has no fixed IP, so the password is your protection).
   - Connect > Drivers: copy the connection string and put your password in it.
2. GitHub: upload index.html, package.json, .gitignore and the api folder to your repository.
3. Vercel (vercel.com): sign in with GitHub, Add New > Project, import the repository.
   Add environment variables, then Deploy:
   - MONGODB_URI = your connection string
   - SYNC_KEY    = a long random password you make up (20+ characters)
   - ALLOWED_ORIGIN (optional) = https://YOURNAME.github.io   (only if you keep using GitHub Pages)
4. Open the page on laptop and phone. Dashboard > Sync and backup:
   - Server address: /api/sync if you open the Vercel site,
     or https://YOUR-PROJECT.vercel.app/api/sync if you open the GitHub Pages site.
   - Sync key: the SYNC_KEY value.

Never commit the connection string or sync key.
