# Registration Visibility Investigation

The owner-authorized live Firestore inspection on 23 August 2026 confirmed that six registration documents exist beneath event-specific `events/{eventId}/registrations/{uid}` paths. Several legacy records do not include a duplicated `eventId` field in their document payload, while newer records do.

The student dashboard must therefore resolve registrations from the document path as well as any payload field. Its visible event list must not depend on the presence of a stored `eventId` field.

The owner registration workspace was then verified against the live data. It now resolves the event-document path to display every registrant’s applied event and hosting club, including legacy registration records that omit the duplicated payload field.
