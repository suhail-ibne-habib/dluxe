# D'LUXE change tracker

Status key: `[ ]` open · `[~]` in progress · `[x]` done

Last updated: 2026-12-26

## Done

- [x] Remove hardcoded `reservations@usvipservices.com` from booking header and quote sidebar
- [x] Add Admin → Settings → Reservations Email (`contact_email`)
- [x] Show the reservations email on booking pages only after it is saved
- [x] Hide the email when the setting is blank

Deploy note: client and API both need to be redeployed. Then save the D'LUXE email in Admin → Settings.

## Live bugs

- [x] **Admin package save fails** on `dluxeservices.com`
  - Cause: admin UI sent `PATCH /api/packages/:id`, API only had `PUT /api/packages/:id`
  - Fix: admin save uses `PUT`; API now accepts both `PUT` and `PATCH`
  - Files: `client/app/admin/packages/page.jsx`, `server/src/routes/packages.js`

## Client requests (24 Dec)

### Booking flow

- [x] Fix booking error: "departure date isn't selected" / From field incomplete
- [x] Ask one way or roundtrip; one-way must not require a return date
- [x] Ask service type: Arrival, Connection, or Departure
- [x] Meet & Greet from Our Services must allow airport and date changes
- [x] Private Suite must open Private Suite, not fall back to Meet & Greet
- [x] Show the correct passenger total as soon as pax is chosen (not only at step 3)
- [x] Move terms acceptance to the last step, just before payment
- [x] Show a final overview before pay: service, airport, date, passengers, price
- [x] Show VIP booking prices in euros, not USD

### Other pages / admin

- [x] Car service: make name, email, and phone required
- [x] Walk through the full booking flow step by step before payment
- [x] Client asked how they can edit contact/content themselves
  - Admin → Settings: reservations email and WhatsApp
  - Admin → Packages: service packages and prices
  - Admin → Airport VIP: airports and locations
  - Admin → Pages: airport page copy
  - Admin → Testimonials: reviews

### Leftover copied-site branding

- [x] Stop loading airport flags from the other company's site
- [x] Change remaining admin/public USD labels to EUR

## Follow-up (27 Dec)

- [x] Roundtrip quotes double the package price, then multiply by passenger count
- [x] Step 5 Terms & Conditions and Privacy Policy are links, with `/terms` and `/privacy` pages
- [x] Our Services / homepage Check Price now keep the selected VIP package instead of falling back to Meet & Greet
- [x] Homepage booking form sits below the navbar, with a stable width so the airport name is readable
- [x] Booking submit uses the same API origin as the site rewrites

## Notes

- VIP booking now asks one-way / roundtrip, same as charter.
- Local catalog includes VIP Private Suite at €1,280 so suite links match. Set the real suite price in Admin → Packages.
- Production needs both client and API redeployed. After the API starts, it creates VIP Private Suite if no suite package exists.
- Package names on the live site previously included VIP Meet & Greet, VIP Terminal, and Standard Greeting.
