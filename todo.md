# Current update checklist

## Supplied content integration

## Firebase authorization-domain resolution

- [x] Add the active development SST Opportunities preview host to Firebase Authentication’s authorized domains.
- [x] Add the published SST Opportunities production host to Firebase Authentication’s authorized domains (owner-confirmed; not re-tested again by request).
- [x] Re-test the Google sign-in redirect after the Firebase Console change.
- [x] Defer authenticated student and admin Firestore flow retesting at the owner’s request; application logic, Firestore rules, and automated checks are included in the published release.

## Firebase sign-in diagnosis

- [x] Capture the current Firebase Authentication error and its exact failing origin.
- [x] Correct the application guidance for the Firebase authorization-domain failure.
- [x] Verify Google sign-in reaches Google’s account-selection flow without the unauthorized-domain error.

- [x] Read and classify the supplied content.
- [x] Map the material to the most suitable SST Opportunities section or interaction.
- [x] Configure Firebase client access only through managed Vite environment variables.
- [x] Add Google sign-in restricted to the `sst.scaler.com` email domain.
- [x] Add Firestore-backed student onboarding and role-aware routing.
- [x] Replace static events and announcements with Firestore data, discovery filters, and one-click registrations.
- [x] Add an admin workspace for event and announcement CRUD, registration exports, and analytics.
- [x] Add Firestore security rules, an environment template, setup documentation, and unit tests.
- [x] Integrate the content using the established editorial visual system.
- [x] Validate the new content on desktop and mobile.
- [x] Save and deliver the integrated update.

- [x] Audit every existing clickable control and identify incomplete flows.
- [x] Define clear, profile-specific analytics for each Network member.
- [x] Add an accessible analytics drawer or panel opened from each profile card.
- [x] Replace temporary profile-opening feedback with the analytics experience.
- [x] Replace remaining placeholder-style actions with working state changes or navigation.
- [x] Verify navigation, filters, analytics controls, desktop layout, and mobile layout.
- [x] Save and deliver the verified update.
