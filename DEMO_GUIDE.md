# Active Dhaka faculty demo

Use the local production preview for this revision. When this revision is deployed, the same walkthrough works on Vercel. Keep one browser profile open so each role sees the same fictional data. Use **Demo session → Log out** before changing roles. The public demo password for all example and newly created accounts is `ActiveDemo2026`.

| Example account | Fictional email |
| --- | --- |
| Adult participant, 21 | `ariyan.adult@example.invalid` |
| Teen participant, 16 | `nabil.teen@example.invalid` |
| Guardian Samira and her linked child Riya | `samira.guardian@example.invalid` |
| Organizer Neighbourhood Circle | `organizer-o5@example.invalid` |
| Demo Administrator | `admin@example.invalid` |

To start over, open a workspace such as **My activities**, choose **Reset Demo Data**, then **Restore demo examples**. This clears locally created accounts and covers as well as changes to listings, saves, interests, and reviews. Use a fictional phone with X placeholders, such as `01XXX-000-401`. Use a JPEG or PNG drawing or fixture for the cover.

## 1. Start with discovery and accounts

1. **3.1 Age-matched home feed.** Open Home signed out and point out the guest-age prompt. Enter 10, then 21. The feed shows approved, active matches in deadline order. Refresh to clear the temporary age. After logging in, change **Temporary age override**, then choose **Use profile age** to restore automatic matching.
2. **1.1 Registration with date of birth.** Choose **Sign Up** from the homepage. Enter a fictional birthday at age 10 to see the guardian options and disabled **Create Account** button. Choose **Create a guardian account**, use an adult birthday, then enter `family@example.invalid`, a fictional full name, the sample phone, and the public demo password in both password fields. Submit again with the same email to show duplicate validation. **Try a fictional example** can fill these details during a presentation.
3. **1.2 Login, logout and session management.** Try the new guardian email with an incorrect demo password. Show the generic error, then log in correctly and refresh. Open **Demo session → Simulate session expiration** to show the seven-day inactivity outcome. Log back in.
4. **1.3 Guardian-managed child profiles.** Open **My dashboard → Add child profile**. Add Fia (age 9) and Kite (age 6), using fictional birthdays. Edit one profile, then switch with **Exploring for**. Show the changing feed. Each child has a separate collection and neither has login credentials.

## Teen guardian consent (proposed enhancement)

1. Sign out. Open **Sign Up → Try a fictional example → Try Teen — Age 16**. Show that Teen Participant is the only account type. Use the prefilled fictional email and Samira’s guardian address, then choose **Create Account**.
2. Show **Pending Guardian Approval**. Try signing in as the new teen with the demo password to show the inactive account. Use **Open guardian sign-in**, or sign in as `samira.guardian@example.invalid`, and go to **Teen consent requests**.
3. Choose **Approve request**. Sign out and sign in as the new teen to open their age-matched feed. To demonstrate rejection, create another teen request, reject it as Samira, and try to sign in as the teen. Choose **Request guardian approval again**, use the same fictional birthday and account email, and send a new request.
4. Try **Adult Participant** and **Adult Organizer** on the same registration page. Show how the adult cards and account fields differ from the teen path. The administrator example is under **Use a demo account** on the sign-in page.

The four registration screenshots are in [docs/registration](docs/registration).

## 2. Create and review a listing

5. **5.1 Organizer registration and profile.** Register `workshop@example.invalid` as an **Organizer** with an adult birthday. Use **Riverside Demo Arts**, type **academy**, area **Aftabnagar**, and a fictional phone. First try age 17 to show the restriction. Log in as the organizer. Open **Edit organizer profile**, change the organization name, and save. The account role is fixed.
6. **2.1 Create a listing.** In **My dashboard**, choose **Create activity**. Enter **Riverside Printmaking Workshop**, type **Arts and Music**, area **Aftabnagar**, venue **Fictional Riverside Studio** (optionally click its spot on the venue map), ages 8–30, a future Wednesday with a start and end time, 9 available seats, and a future deadline before it starts. Choose **Paid** and enter 150 BDT. In the description, include “Explore linocut patterns with a fictional studio.” Try a maximum age below the minimum or a deadline before today to show validation.
7. **2.3 Cover image upload.** Select a JPEG or PNG of at most 2 MB and show the preview. A GIF or oversized file produces an error. Submit. The organizer sees **Pending**. Copy the details URL from **My Listings**. Open that URL signed out to show that a guest cannot see it.
8. **6.1 Listing approval queue.** Log in as Administrator. Open **My dashboard**. The queue shows the organizer, type, and submission date. Open **Review listing details**. Try **Reject listing** with an empty reason, then reject it with “Clarify the fictional venue.” The organizer can now see that reason. Edit the listing, remove or replace the cover, and resubmit. Switch to Administrator and **Approve and publish**. Show the listing is now public in Explore.
9. **5.2 My Listings dashboard.** As the owner, show the **Approved** filter, remaining seats, and interested count. Log in as the seeded organizer to show that this listing and its leads appear only for its owner.

## 3. Find the listing and demonstrate participation

10. **3.2 Keyword search.** As the adult participant, try `PrInTmAkInG` for the title and `LINOCUT` for the description. Enter a term with no matches to show the guidance to browse by type.
11. **3.3 Filters and sorting.** Combine **Arts and Music**, **Aftabnagar**, **Paid**, and **Wednesday**. Show the count and try **Newest**, **Registration deadline**, and **Seats remaining**. Show **Free** and **Stipend** among the cost choices, then **Clear filters**.
12. **4.1 Listing details page.** Open the workshop. Point out the schedule and duration, area and venue, age range, fee, seats, deadline, organizer phone, and interest count. Save it for the presentation. Refresh **My activities** to show the save.
13. **4.2 Expression of interest with age-tier contact rules.** Mark **Interested** as the adult and again as the seeded teen. Log in as the guardian, select Fia and mark **Interested** on her behalf. Show the interest count rise once per profile. Choose **Withdraw interest** as the teen after showing the organizer’s view. No booking is made.
14. **5.3 Interest leads per listing.** As the owner, expand **Interest leads**. Show the recent timestamps, adult name/email/phone, teen first name and age, and child first name and age with the guardian’s name/email/phone. Mark one entry **Contacted** and refresh. The teen’s entry disappears after withdrawal.
15. **2.2 Edit, close and deactivate listings.** Create another fictional listing with 0 available seats, then approve it as Administrator. As the owner, use **Close listing** and confirm. Its direct URL shows **Closed**, and it is absent from discovery. **Deactivate listing** and confirm. It remains in **My Listings**, but ordinary visitors cannot open its URL.

## 3a. Interactive map (WBS 8.1)

Use one to two minutes after step 11. This needs an internet connection for the OpenStreetMap tiles.

1. Signed out, open **Explore activities** and choose **Map view**. Anyone can use it. Without a guest age it shows every listing. Enter an age to show only those that fit. Zoom and drag, then tap an area pill such as **Uttara** and **Reset Dhaka view**.
1. On a wide screen, choose **Split view**. Hover a card to see its pin highlight and bounce. Select a pin to fly to it and highlight its card.
2. Choose **Arts and Music**, then **Aftabnagar**. The markers update with the result count. **Clear filters** keeps the map open.
3. Set **Temporary age override** to 14. The two Uttara listings at the fictional Curiosity Lab share one marker labelled **2**. Open it to show both, then choose **Use profile age**.
4. Open the **Riverside Printmaking Workshop** marker. Point out the cover, type, ages, venue, date, and cost, then choose **View details**. Use the browser Back button to return to the map.
5. As the organizer, **Edit listing** to show **Venue location on the map**. Click the map, drag the marker, and point out the coordinates. Resubmitting sends the listing back to **Pending**. The administrator sees the **Map location** in the review. The marker returns after approval.

If the venue has a slow or blocked network connection, the map shows that tiles could not load. The markers still work, and **List view** has every result.

## 4. Finish with administration

16. **6.2 Account management.** Search for the workshop organizer by name or email. Open its details, choose **Suspend account**, and confirm. The organizer cannot log in and its approved workshop disappears from discovery. Reactivate the account and confirm that both return. Review both changes in **Simulated audit history**.
17. **6.3 Platform statistics by age bracket.** Show the live counts of users, organizers, listings and interest records, then the breakdown by status, type, and area and the most popular type for each age bracket. Withdraw another interest and return to the dashboard to show the change.

For a five-minute presentation, prepare the guardian and organizer accounts first. Spend one minute on age-matched discovery, one on the guardian switching profiles, two submitting and approving the workshop, and one expressing interest and showing the organizer’s permitted fields. Use the full walkthrough for acceptance checks.
