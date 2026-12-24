# Visual and workflow verification

The screenshots compare the original demo with ASP.NET Core MVC in Chrome at 1440 × 1060 and 390 × 844 using the same demo data and clock. See `original/`, `mvc/` and `comparison.json`.

- **HTTP parity.** All 46 HTML routes returned matching markup after trimming outer whitespace. All 258 copied web assets matched the source byte-for-byte and were served successfully. The homepage alias, missing pages, and media range requests were checked.
- **Visual parity.** 84 of 95 screenshot pairs were pixel-identical. The other pairs had small rendering differences. The room page initially had two lazy images missing from the baseline screenshot. Recapturing after image decoding reduced that difference to 20 pixels. Other desktop differences affected at most 377 pixels per capture. The three mobile differences affected the rightmost 4-pixel scrollbar strip.
- **Browser workflows.** Passed registration, demo membership, sign-in and logout, role redirects, room and AI design saves, reuse listing and moderation, service quotes, notifications, workshop scheduling, PDF and image sharing, revision requests, delivery, review, provider approval and the admin page checks.
- **Stripe sandbox.** Tested the disabled response on the running MVC application. Tested generic and project checkout, status verification, repeat checkout, invalid amount, origin checks and browser cookie binding against simulated Stripe responses. A hosted Stripe checkout was not run from this MVC environment.
- **Build.** Debug and Release succeeded on .NET 10 with zero warnings and errors. The database migration and database checks were deferred at the user's request.
