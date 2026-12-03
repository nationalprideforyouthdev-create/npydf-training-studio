# NPYDF Training Studio

Independent training-material application for National Pride for Youth Development Foundation (NPYDF), Chipata, Zambia.

## Hosting
GitHub Pages: https://nationalprideforyouthdev-create.github.io/npydf-training-studio/

## Current features
- Responsive dashboard and navigation
- NPYDF course catalogue across five programme areas
- Expanded professional training resource builder with course profile, measurable outcomes, six detailed modules, facilitator notes, learner workbook prompts, practical exercises, case studies, knowledge assessment, suggested marking guide, competency rubric, evaluation form, learner action plan and quality-assurance guidance
- A4 PDF export and browser printing
- Document library (Firebase cloud storage when configured; otherwise local browser storage)
- Firebase Authentication integration (requires a separate Firebase project)

## Firebase setup (separate project required)
1. Create a NEW Firebase project dedicated to NPYDF Training Studio. Do not use the existing NPYDF admin portal or PrideSpin project.
2. Register a Web App in the Firebase project.
3. Enable Authentication > Sign-in method > Email/Password.
4. Create a Cloud Firestore database.
5. Copy the Firebase Web App configuration into `firebase-config.js`, replacing the placeholder object.
6. In Firestore Rules, begin with the following user-owned data rule:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    match /users/{userId}/trainingDocuments/{documentId} {
      allow read, write: if signedIn() && request.auth.uid == userId;
    }
  }
}
```

7. Create authorised accounts in Firebase Authentication. Do not enable public self-registration unless the organisation intends to manage open registration.
8. Add the GitHub Pages domain to Firebase Authentication > Settings > Authorized domains.

## Publish with GitHub Pages
In the repository, open **Settings > Pages**. Under Build and deployment select **Deploy from a branch**, choose **main** and **/(root)**, then Save. Wait for the deployment to complete.

## Important security notes
- Firebase browser configuration is not a service-account secret, but Firestore security rules and Authentication must be configured correctly.
- Never commit service-account JSON, private API keys, passwords or AI-provider secrets.
- The initial generator creates a structured editable training draft from a curriculum framework. It is not yet connected to a generative AI model. A secure server-side AI endpoint can be added later.
- Review all generated material for technical accuracy, safeguarding, local requirements and accreditation before use.

## Files
- `index.html` – app shell and screens
- `styles.css` – responsive design
- `app.js` – navigation, generator, PDF export and Firebase integration
- `firebase-config.js` – dedicated Firebase web configuration placeholder
