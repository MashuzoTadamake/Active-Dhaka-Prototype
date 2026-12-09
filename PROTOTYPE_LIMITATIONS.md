# Active Dhaka prototype limitations

Active Dhaka is a frontend-only academic demo. Use fictional people, phone placeholders, reserved example email addresses, and nonpersonal images. The public demo password is shared. The app never needs a real password or information about a real child.

| Area | What the prototype demonstrates | What production would need |
| --- | --- | --- |
| Accounts and sessions | Fictional registration, date-of-birth rules, fixed account roles, seven-day idle sessions, logout and suspension. | Secure password handling, verification, session management and server-side authorization on every request. |
| Guardian profiles and participation | A guardian manages separate fictional child profiles and expresses or withdraws interest for a child. | Verified guardian relationships, a consent process, and server-side access enforcement. |
| Teen guardian consent | New teen accounts request approval from an existing fictional guardian in the same browser. Only the linked guardian can decide in the demo interface. Pending and rejected accounts stay inactive, and a rejected teen can submit a new request. Existing accounts keep their earlier access. This enhancement sends no email. | Verified guardianship and email ownership, a backend consent record, secure recovery and authorization, and appropriate policy review. Browser tools can change demo records, so these controls provide no production enforcement. |
| Organizer and listing controls | Owner-only management in the UI, moderation, publication, closing, deactivation and account suspension. | Server-enforced ownership, durable moderation records and reliable publication across devices. |
| Contact visibility | Child first name and age with guardian contact, teen first name and age, and adult name, phone, and email. | Server-side field filtering, secure storage and data handling, retention policies, and legal review. The proposed rules make no claim of legal compliance. |
| Cover images | JPEG and PNG images up to 2 MB are stored in browser IndexedDB. | Server-side content checks, access controls and durable image storage. |
| Statistics and audit history | Counts and audit events reflect the current browser’s data. | A shared database, integrity checks, reliable analytics and an audit log with server-controlled actor and time. WBS criterion 6.3(d) requires matching database totals in production. |
| Interactive map | Leaflet map with public OpenStreetMap tiles, fictional venue coordinates, an organizer location picker, and area-centre placement when a listing has no exact venue. Map and split views are stored in the URL. Guests without an age see every listing until they enter one. Listing coordinates use the same localStorage as other listing fields. | A tile provider with a usage agreement (the public OSM server is for light use and needs a network connection), address search or geocoding, verified venue locations, and server-side storage. The map shows no traffic, routes, directions or user location. The app never asks for a device location. |
| Participation | Interest and Contacted are local records. | Real registration, seat allocation or communication if added later. This demo sends no messages and performs no bookings or payments. |

The seeded schedules use fixed fictional dates. An expired sample drops out of the age-matched feed. Use a future schedule when creating a listing for a later presentation.

localStorage and IndexedDB are available only in the same browser profile and site origin. They do not sync across users, devices, browser profiles, or deployment domains. People with access to the browser’s developer tools can inspect or change the stored demo data. Clearing site data, using private browsing, or blocking storage can limit persistence.
