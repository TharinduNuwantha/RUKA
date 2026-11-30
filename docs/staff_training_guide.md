# RUKA BARBER — Bilingual Staff Operating Manual
# කාර්ය මණ්ඩල ද්විභාෂා මෙහෙයුම් මාර්ගෝපදේශය

---

## SECTION 1: RECEPTION DESK OPERATIONS (පිළිගැනීමේ නිලධාරී මෙහෙයුම්)

### English: Front Desk & Booking Workflow
1. **Navigating the Calendar (`/admin/calendar`):**
   - Use the date selector to view bookings for today or upcoming dates.
   - Bookings are displayed per barber column in 15-minute slot increments.
   - Status indicators:
     - 🟡 **Confirmed:** Customer booked; awaiting arrival.
     - 🔵 **In Service:** Customer seated in barber chair.
     - 🟢 **Completed:** Service finished; awaiting POS payment or redeemed via membership.
     - 🔴 **Cancelled / No-Show:** Released slot.
2. **Handling Walk-In Appointments:**
   - If a customer arrives without a booking and a chair is free, click **"Add Walk-in"** on the calendar.
   - Select the service, available barber, and customer name/phone.
   - Slot is instantly locked to prevent online booking overlap.
3. **Reassigning a Barber Chair:**
   - If a barber is running late, open the booking modal, select **"Reassign Staff"**, choose an eligible barber who possesses the required skill, and click save. The customer is automatically updated.

---

### සිංහල: පිළිගැනීමේ කවුන්ටරය සහ වෙන්කිරීම් කළමනාකරණය
1. **දින දර්ශනය භාවිතය (`/admin/calendar`):**
   - අද දින හෝ ඉදිරි දිනවල වෙන්කිරීම් බැලීමට ඉහළ ඇති දින තේරීම භාවිත කරන්න.
   - සෑම බාබර් ශිල්පියෙකුටම වෙන්වූ තීරුවල විනාඩි 15 කාල පරාසයන් අනුව වෙන්කිරීම් දිස්වේ.
   - තත්ත්ව වර්ණ:
     - 🟡 **තහවුරු කළ (Confirmed):** පාරිභෝගිකයා පැමිණෙන තෙක් බලා සිටී.
     - 🔵 **සේවාවේ (In Service):** පාරිභෝගිකයා අසුන්ගෙන සේවාව ලබමින් සිටී.
     - 🟢 **සම්පූර්ණ කළ (Completed):** සේවාව අවසන්; මුදල් අයකැමි වෙත යොමු කෙරේ.
     - 🔴 **අවලංගු කළ (Cancelled):** වෙන්කිරීම අවලංගු කර ඇත.
2. **ක්ෂණිකව පැමිණෙන පාරිභෝගිකයන් (Walk-ins):**
   - කලින් වේලාවක් වෙන් නොකර පැමිණෙන පාරිභෝගිකයෙකු සඳහා හිස් වේලාවක් තිබේ නම්, **"Add Walk-in"** බොත්තම ඔබා සේවාව, බාබර්වරයා සහ දුරකථන අංකය ඇතුළත් කරන්න.
3. **බාබර්වරයා මාරු කිරීම (Reassign):**
   - යම් හදිසි අවස්ථාවකදී බාබර්වරයා මාරු කිරීමට අවශ්‍ය නම්, අදාළ වෙන්කිරීම විවෘත කර සුදුසු වෙනත් බාබර්වරයෙකු තෝරා යාවත්කාලීන කරන්න.

---

## SECTION 2: BARBER CHAIR OPERATIONS (බාබර් ශිල්පීන්ගේ මෙහෙයුම්)

### English: Daily Barber Station Workflow
1. **Viewing Today's Queue & Bookings (`/admin/calendar` or mobile view):**
   - Check your schedule at the start of your shift.
   - Review service duration and scheduled buffer time (5–15 mins between cuts).
2. **Accessing Customer Style Preferences:**
   - Open the customer's appointment to view their **Style Profile**.
   - Review past preferred guard numbers (e.g. #1.5 on sides), fade styles (skin, taper, low fade), and top scissor length.
   - *Note:* Customer profile notes are visible to you, but internal receptionist billing notes are kept confidential.
3. **Marking Service Transitions:**
   - When the customer sits in your chair: Click **"Start Service"** (transitions to `in_service`).
   - When finished: Click **"Complete Service"** (transitions to `completed`). This automatically frees your chair for the next slot.

---

### සිංහල: බාබර් ශිල්පීන්ගේ දෛනික කාර්යයන්
1. **දෛනික කාලසටහන පරීක්ෂා කිරීම:**
   - ඔබගේ සේවා මුරය ආරම්භයේදී දින දර්ශනය පරීක්ෂා කර ඔබගේ සේවා වාර සහ වේලාවන් දැනගන්න.
   - සෑම සේවාවක් අතරම විනාඩි 5 සිට 15 දක්වා විවේක කාලයක් (buffer) ස්වයංක්‍රීයව වෙන් කර ඇත.
2. **පාරිභෝගික විලාසිතා තොරතුරු (Style Profile):**
   - පාරිභෝගිකයාගේ නම මත ක්ලික් කර පෙර කපන ලද කොණ්ඩ විලාසිතාව, ක්ලිපර් අංක (guard numbers), සහ රැවුල මෝස්තර පිළිබඳ සටහන් බලන්න.
3. **සේවා තත්ත්වය යාවත්කාලීන කිරීම:**
   - පාරිභෝගිකයා අසුන්ගත් පසු **"Start Service"** ඔබන්න.
   - සේවාව අවසන් වූ වහාම **"Complete Service"** ඔබන්න. මෙය ඊළඟ පාරිභෝගිකයාට වේලාව නිවැරදිව පවත්වා ගැනීමට අත්‍යවශ්‍ය වේ.

---

## SECTION 3: POS CASH REGISTER & PAYMENT SETTLEMENT (මුදල් අයකැමි කටයුතු)

### English: Checkout & Reconciliation (`/admin/pos`)
1. **Processing Checkout:**
   - Select the completed booking or enter walk-in items manually.
   - Choose the payment method:
     - **Cash:** Enter tendered amount (e.g. LKR 2,000 for a LKR 1,500 cut). The screen displays the exact change to return (LKR 500).
     - **Card POS:** Swipe/tap customer card on the physical terminal. Enter the authorization reference code.
     - **LANKAQR / Bank Transfer:** Display the salon static QR code. Verify the SMS notification or bank slip on your phone before clicking **"Verify & Settle"**.
2. **Generating Digital & Printed Receipts:**
   - Click **"Print Receipt"** for standard 80mm thermal paper receipts.
   - Receipts include official reference (`RK-REC-YYMMDD-XXXXXX`), salon address, staff name, itemized services, and whole LKR pricing.
3. **End-of-Day Register Reconciliation:**
   - Navigate to `/admin/reports` or POS daily report tab.
   - Verify that physical cash in the drawer matches **"Expected Cash Drawer"**.

---

### සිංහල: මුදල් අයකැමි සහ බිල්පත් නිකුත් කිරීම (`/admin/pos`)
1. **ගෙවීම් භාර ගැනීම:**
   - සම්පූර්ණ කළ සේවාව තෝරා ගෙවීම් ක්‍රමය තෝරන්න:
     - **මුදල් (Cash):** පාරිභෝගිකයා ලබා දුන් මුදල ඇතුළත් කරන්න (උදා: රු. 1,500 බිලට රු. 2,000). ආපසු ලබා දිය යුතු මුදල (රු. 500) තිරයේ දිස්වේ.
     - **ක්‍රෙඩිට්/ඩෙබිට් කාඩ්පත්:** කාඩ්පත් මැෂිම මගින් ගෙවීම සිදු කර අනුමැති කේතය (approval code) සටහන් කරන්න.
     - **LANKAQR / බැංකු හුවමාරු:** සැලෝන් QR කේතය පෙන්වා මුදල් ලැබුණු බවට දුරකථන SMS පණිවිඩය තහවුරු කරගත් පසු බිල්පත අනුමත කරන්න.
2. **බිල්පත මුද්‍රණය කිරීම:**
   - **"Print Receipt"** ඔබා පාරිභෝගිකයාට රිසිට්පත ලබා දෙන්න. එහි නිල අංකය, සේවාවන් සහ ගෙවූ මුදල පැහැදිලිව සටහන් වේ.
3. **දින අවසානයේ මුදල් ගැලපීම:**
   - දින අවසානයේ ලාච්චුවේ ඇති මුදල් ප්‍රමාණය සහ පද්ධතියේ දැක්වෙන මුළු මුදල් ප්‍රමාණය නිවැරදිව සමපාත වන බව තහවුරු කරන්න.

---

## SECTION 4: WALK-IN QR QUEUE MANAGEMENT (ක්ෂණික QR පෝලිම් පද්ධතිය)

### English: Reception Desk Walk-In Queue
1. **Assisting Customers with QR Join:**
   - Point waiting walk-in customers to the standee QR code on the reception counter (`/queue`).
   - Customer scans using their mobile camera, enters their first name and mobile phone, and joins the queue.
   - The public screen (`/queue`) updates in real-time with their token (e.g. `Q-004`).
2. **Calling Next Customer:**
   - When a barber chair opens up, click **"Call Next"** on `/admin/queue`.
   - The token status transitions to `called`. Call the customer's name/token in the heritage lounge.
3. **Pausing the Queue:**
   - If the salon reaches maximum capacity during peak hours, toggle **"Pause Queue"**. Existing waiting customers remain queued, but new joins are gently prevented with an explanatory message.

---

### සිංහල: ක්ෂණික QR පෝලිම කළමනාකරණය
1. **පාරිභෝගිකයා පෝලිමට එක් කිරීම:**
   - වේලාවක් වෙන් නොකර පැමිණෙන පාරිභෝගිකයින්ට පිළිගැනීමේ කවුන්ටරයේ ඇති QR කේතය ස්කෑන් කර නම සහ දුරකථන අංකය ඇතුළත් කිරීමට උදව් කරන්න.
   - පාරිභෝගිකයාගේ ටෝකන් අංකය (උදා: `Q-004`) තිරයේ සටහන් වේ.
2. **ඊළඟ පාරිභෝගිකයා ඇමතීම:**
   - බාබර් අසුනක් නිදහස් වූ වහාම **"Call Next"** ඔබා අදාළ ටෝකන් අංකය හෝ නම ආලින්දයේදී අමතන්න.
3. **පෝලිම තාවකාලිකව නැවැත්වීම (Pause):**
   - සැලෝන් පරිශ්‍රය තුළ තදබදය වැඩි වූ විට පෝලිම තාවකාලිකව නවතා තැබීමට **"Pause Queue"** ක්‍රියාත්මක කරන්න.

---

## SECTION 5: CUSTOMER REFERENCE PHOTO CONSENT (පාරිභෝගික ඡායාරූප සහ පුද්ගලිකත්වය)

### English: Absolute Privacy Protocol
1. **Mandatory Consent:**
   - **NEVER take or upload a customer reference photo without their explicit recorded consent.**
   - Before taking a photo of a finished haircut or beard trim, ask: *"May we save this reference photo in your private style profile for future appointments?"*
   - Toggle **"Photo Consent Granted"** on the customer profile. The system will strictly block uploads if consent is not marked.
2. **Private Storage:**
   - Explain to the customer that their photos are stored in private, encrypted salon storage and are **NEVER published to the public gallery or social media** without separate written commercial release.
3. **Right to Withdraw:**
   - If a customer requests photo deletion, click **"Revoke Photo Consent"**. All active photos are immediately and permanently deactivated.

---

### සිංහල: පාරිභෝගික ඡායාරූප සහ පුද්ගලිකත්ව නීති
1. **අනිවාර්ය එකඟතාව:**
   - **පාරිභෝගිකයාගේ පැහැදිලි අවසරයකින් තොරව කිසිදු විටෙක ඡායාරූප ලබා ගැනීම හෝ උඩුගත කිරීම නොකරන්න.**
   - කොණ්ඩය කැපීමෙන් පසු ඡායාරූපයක් ගැනීමට පෙර පාරිභෝගිකයාගෙන් විමසා පද්ධතියේ **"Photo Consent Granted"** සක්‍රීය කරන්න.
2. **පුද්ගලිකත්ව සහතිකය:**
   - මෙම ඡායාරූප පාරිභෝගිකයාගේ මීළඟ පැමිණීමේදී විලාසිතාව මතක් කර ගැනීමට පමණක් සුරක්ෂිතව තබා ගන්නා බවත්, ප්‍රසිද්ධියේ ප්‍රදර්ශනය නොකරන බවත් පාරිභෝගිකයාට සහතික වන්න.
3. **ඡායාරූප ඉවත් කිරීම:**
   - පාරිභෝගිකයෙකු තම ඡායාරූප ඉවත් කිරීමට ඉල්ලා සිටියහොත්, වහාම **"Revoke Photo Consent"** ඔබා සියලු ඡායාරූප පද්ධතියෙන් ඉවත් කරන්න.
