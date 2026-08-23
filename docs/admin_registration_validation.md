# Admin Registration Event-First Validation

The Admin Registrations workspace was validated in an authenticated owner session after the event-first redesign. The live event catalog rendered three horizontal cards—CodeSprint, Gradient Rush, and NAT SWIMMING—with each card showing its club, event date, and live registration total.

Selecting CodeSprint displayed only its three registration records. Selecting Gradient Rush immediately replaced the attendee area with only its two registration records. The implementation determines event association from each Firestore registration document’s parent event path, so the display remains compatible with records that do not duplicate an `eventId` field in their payload.

No student names, emails, or other personal data are recorded in this validation note.
