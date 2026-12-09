# Durood Tracker (দুরুদ শরীফ আমল ট্র্যাকার)

## Setup
1. Firebase Console -> create a project -> create **Firestore Database**.
2. Project settings -> add a **Web app** -> copy the config into `js/config.js`.
3. Firestore -> **Rules** tab -> paste this and Publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /counter/total {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasOnly(['count'])
                            && request.resource.data.count is int
                            && request.resource.data.count >= 0;
    }
  }
}
```

## Run
The page uses ES modules, so it does NOT work by double-clicking index.html.
- Local test: VS Code "Live Server", or run `npx serve` in this folder.
- Share with everyone: deploy the folder with Firebase Hosting (`firebase deploy`),
  or Netlify / GitHub Pages, then send the link to the group.

## Files
- index.html      page structure
- css/style.css   design
- js/goals.js     goal logic (100 -> 1,000 -> 10,000)
- js/config.js    Firebase config (you edit this)
- js/db.js        Firestore read/write
- js/ui.js        updates the page
- js/main.js      connects everything
