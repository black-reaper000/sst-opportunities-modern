# Alumni directory validation record

## Development verification

On 23 August 2026, the authenticated permanent owner used the unpublished Campus Control Center’s **Import official directory** control. The application confirmed that **15 official directory profiles** were imported into the Firestore `/alumni` collection.

The Administrator Alumni workspace then displayed the imported names and public role summaries, including Ajij Uttam, Lakshay Jagga, Shaurya Verma, Srinidhi Narendran, and Suryansh Dubey. The import uses stable project-hosted copies of public official-directory portraits and retains the official Scaler directory source URL on each record.

The student-facing directory is seeded from the same source-backed profile list and reads any Firestore overrides from `/alumni`.

## Student directory verification

The authenticated development route `/alumni` was verified after the import. It rendered all **15** profile cards with locally managed portrait URLs, displayed batches 2023, 2024, and 2025 as filters, exposed the directory source link, and surfaced the supplied public role and organization information. The permanent owner can open this route for preview without being redirected into `/admin`.

The desktop visual check confirmed that the directory follows the SST editorial layout: an Alumni entry in the navigation, a compact directory summary, source-directory action, search and batch controls, and a three-column card grid with official portraits.

The interaction check confirmed that the **Batch 2023** filter reduced the set to Shreshtha Sharma, Suryansh Dubey, and Shrimay Somani. Opening Shreshtha Sharma’s profile displayed the supplied public headline, location, school, confidence label, source attribution, official-directory action, and public LinkedIn link.

## Mobile verification

An authenticated 375-pixel-width preview of `/alumni` confirmed that the navigation contracts to its mobile control, the summary panels stack, the search and batch controls remain visible, and the card grid becomes one column. The profile detail pattern remains available as an overlay from the mobile card actions.

The end-to-end mobile interaction was also exercised: selecting a mobile **View Profile** action opened Lakshay Jagga’s responsive detail overlay, with source-backed portrait, confidence label, public fields, and the external official-directory and LinkedIn actions preserved in the phone-width view.
