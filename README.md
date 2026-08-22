# SST Opportunities

SST Opportunities is a Firebase-backed campus platform for **SST students**. It uses Google Authentication, blocks any account outside the `@sst.scaler.com` domain, creates a student profile during onboarding, and uses Firestore for events, registrations, announcements, and role-gated administration.

## Required Firebase configuration

The Firebase web configuration is loaded only from managed `VITE_FIREBASE_*` environment variables. Use `.env.local.example` as the variable list; do not commit a populated `.env` file. In the Firebase console, enable **Google** as an Authentication provider and add the deployed site domain to the authorized-domain list.

### Resolve `auth/unauthorized-domain`

Open **Firebase Console → Authentication → Settings → Authorized domains → Add domain** and add the host name only (without `https://` or a path) for each environment that will open Google sign-in:

| Environment | Host to authorize |
| --- | --- |
| Production | `sstoppdash-ql7a2dt6.manus.space` |
| Current development preview | `3000-iuktmkiy0to1pusewe5n8-fa7916c4.sg1.manus.computer` |

Save the change, reload the application, and start the Google sign-in flow again. The official Firebase Google sign-in guide also requires the Google provider to be enabled under **Authentication → Sign-in method**.[1]

## Roles and protected administration

The application uses one Firebase Google identity and one Firestore profile per SST member. The owner bootstrap address, `raghav.26bcs10384@sst.scaler.com`, resolves to `role: "owner"` and is immediately redirected to `/admin`. This email is used only to establish the permanent owner record; all ongoing access decisions use the profile’s stored `role`.

| Role | Access |
| --- | --- |
| `owner` | Full Campus Control Center, including promotion and demotion of administrators. |
| `admin` | Events, registrations, announcements, student and alumni operations, Campus Pulse, and activity logs. |
| `student` | The unchanged student-facing SST Opportunities experience. |

The `Admins & Roles` workspace is visible to the owner only. The owner promotes an existing student by changing the Firestore profile role to `admin`; the person’s existing SST Google account is their administrator identity on the next login. Normal administrators never receive owner-management controls and cannot modify, remove, or demote the protected owner.

## Firestore security

Deploy `firestore.rules` through the Firebase console or Firebase CLI before opening the application to students. The rules limit access to SST email addresses, prevent duplicate self-registrations, restrict student data to its owner, allow only the permanent owner to change administrator roles, protect the owner record from deletion or role change, and reserve operations on events, announcements, alumni, and the activity log for administrative roles.

## Data model

| Collection | Purpose |
| --- | --- |
| `/users/{uid}` | Student onboarding profile and role. |
| `/events/{eventId}` | Event content, discovery metadata, and status. |
| `/events/{eventId}/registrations/{uid}` | One registration document per student and event. |
| `/announcements/{announcementId}` | Campus and club updates, including optional announcements created with events. |
| `/alumni/{alumniId}` | Admin-approved alumni profiles and optional student-provided LinkedIn URL. |
| `/activityLogs/{logId}` | Immutable administrative accountability record. |

## Verification

Run `pnpm test`, `pnpm check`, and `pnpm build`. The current suite verifies the SST domain restriction and Firebase configuration contract; browser testing requires an enabled Firebase project with Google sign-in and deployed Firestore rules.

## References

[1]: https://firebase.google.com/docs/auth/web/google-signin "Authenticate Using Google with JavaScript | Firebase"
