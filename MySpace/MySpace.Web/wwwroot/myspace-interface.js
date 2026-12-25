(() => {
  const root = document.documentElement;
  const storageKey = 'myspace-interface';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  const preferences = { language: saved.language === 'ar' ? 'ar' : 'en', dark: saved.dark === true };
  const phrases = new Map(Object.entries({
    'Browse Furniture':'تصفّح الأثاث','Start Planning':'ابدأ التخطيط','My Home':'منزلي','Dashboard':'لوحة التحكم','Overview':'نظرة عامة','Users':'المستخدمون',
    'Projects':'المشاريع','Reports':'التقارير','My Projects':'مشاريعي','My Requests':'طلباتي',
    'Messages':'الرسائل','Settings':'الإعدادات','Notifications':'الإشعارات','Subscriptions':'الاشتراكات',
    'Log In':'تسجيل الدخول','Login':'تسجيل الدخول','Logout':'تسجيل الخروج','Log Out':'تسجيل الخروج',
    'Create Account':'إنشاء حساب','Create Your Account':'أنشئ حسابك','Admin Sign In':'دخول الإدارة',
    'Welcome Back':'أهلًا بعودتك','Back to Home':'العودة للرئيسية','Email Address':'البريد الإلكتروني',
    'Email':'البريد الإلكتروني','Password':'كلمة المرور','Confirm Password':'تأكيد كلمة المرور',
    'Full Name':'الاسم الكامل','Phone Number':'رقم الهاتف','Account Type':'نوع الحساب',
    'Homeowner':'صاحب المنزل','Interior Designer':'مصمّم داخلي','Service Provider':'مزوّد خدمة',
    'Remember email':'تذكّر البريد الإلكتروني','Remember me':'تذكّرني','Show':'إظهار','Hide':'إخفاء',
    'Forgot password?':'نسيت كلمة المرور؟','Demo account':'حساب تجريبي',
    'Continue with demo account':'المتابعة بالحساب التجريبي',
    'Homeowner or professional? Sign in here':'صاحب منزل أو مهني؟ سجّل دخولك هنا',
    'Find a Professional':'ابحث عن مهني','Designers & Services':'المصمّمون والخدمات',
    'Designers & Service Providers':'المصمّمون ومزوّدو الخدمات',
    'AI Design':'تصميم الغرفة','Room Planner':'مخطّط الغرفة','Room Details':'تفاصيل الغرفة',
    'Choose a Room':'اختر غرفة','Add Room':'إضافة غرفة','Add a New Room':'إضافة غرفة جديدة',
    'Room Name':'اسم الغرفة','Room Type':'نوع الغرفة','Rooms':'الغرف','Your Rooms':'غرفك',
    'Save Room':'حفظ الغرفة','Save Design':'حفظ التصميم','Saved Designs':'التصاميم المحفوظة',
    'Find This Piece':'ابحث عن هذه القطعة','Reuse Furniture':'إعادة استخدام الأثاث',
    'Post Furniture':'إضافة إعلان أثاث','Find Furniture':'ابحث عن أثاث','Budget Planner':'مخطّط الميزانية',
    'Request Service':'اطلب خدمة','Request a Service':'اطلب خدمة','Send Request':'إرسال الطلب',
    'On-site Visit':'زيارة ميدانية','On-site visit':'زيارة ميدانية','Remote design':'تصميم عن بُعد',
    'View details':'عرض التفاصيل','View Profile':'عرض الملف','Save Changes':'حفظ التغييرات',
    'Save changes':'حفظ التغييرات','Cancel':'إلغاء','Close':'إغلاق','Back':'رجوع','Next':'التالي',
    'Search':'بحث','All':'الكل','Pending':'قيد الانتظار','Completed':'مكتمل','In Progress':'قيد التنفيذ',
    'Approved':'معتمد','Rejected':'مرفوض','Active':'نشط','Review queue':'قائمة المراجعة',
    'Designer approvals':'اعتمادات المصمّمين','Provider approvals':'اعتمادات مزوّدي الخدمات',
    'Service requests':'طلبات الخدمات','Professional approvals':'اعتمادات المهنيين',
    'Total records':'إجمالي السجلات','Project status':'حالة المشروع','Account status':'حالة الحساب',
    'How It Works':'كيف يعمل ماي سبيس','Room Collections':'مجموعات الغرف',
    'Meet the Designers':'تعرّف على المصمّمين','About MySpace':'عن ماي سبيس',
    'Explore Collection':'استكشف المجموعة','The MySpace Room Collection':'مجموعة غرف ماي سبيس',
    'Design the way':'صمّم المكان','you live.':'على طريقتك.','Menu':'القائمة'
  }));
  for (const [en, ar] of Object.entries({
  "Add a room": "إضافة غرفة",
  "Dashboard Overview": "نظرة عامة",
  "Professional Dashboard": "لوحة المهني",
  "Service Provider Dashboard": "لوحة مزوّد الخدمة",
  "Designer Dashboard": "لوحة المصمّم",
  "Admin Dashboard": "لوحة الإدارة",
  "Welcome back": "أهلًا بعودتك",
  "Platform overview and operations": "نظرة عامة على عمليات المنصة",
  "Registered accounts": "الحسابات المسجّلة",
  "Approved professionals": "المهنيون المعتمدون",
  "Pending reviews": "المراجعات المعلّقة",
  "Active projects": "المشاريع النشطة",
  "Recent activity": "آخر النشاطات",
  "Current": "حالي",
  "No records yet.": "لا توجد سجلات بعد.",
  "Statistics appear as your platform grows.": "بتظهر الإحصائيات عند إضافة سجلات.",
  "Admin account settings": "إعدادات حساب الإدارة",
  "Display name": "اسم العرض",
  "View Portfolio": "عرض الأعمال",
  "Choose a service format": "اختر صيغة الخدمة",
  "Review professional profiles": "مراجعة الملفات المهنية",
  "Track service activity": "متابعة نشاط الخدمات",
  "Review queue": "قائمة المراجعة",
  "My profile": "ملفي الشخصي",
  "Profile": "الملف الشخصي",
  "Profile & Settings": "الملف والإعدادات",
  "Account settings": "إعدادات الحساب",
  "Privacy": "الخصوصية",
  "Appearance": "المظهر",
  "Language": "اللغة",
  "Date": "التاريخ",
  "Time": "الوقت",
  "Budget": "الميزانية",
  "Room": "الغرفة",
  "Description": "الوصف",
  "Project description": "وصف المشروع",
  "City": "المدينة",
  "Location": "الموقع",
  "Category": "الفئة",
  "Status": "الحالة",
  "Action": "الإجراء",
  "Actions": "الإجراءات",
  "Rating": "التقييم",
  "Review": "المراجعة",
  "Reviews": "التقييمات",
  "Support": "الدعم",
  "Send Message": "إرسال رسالة",
  "Send message": "إرسال رسالة",
  "No messages yet.": "لا توجد رسائل بعد.",
  "No new notifications.": "لا توجد إشعارات جديدة.",
  "Enter the city and neighborhood for the visit.": "أدخل المدينة والحي للزيارة.",
  "Enter the workshop address.": "أدخل عنوان الورشة.",
  "Enter the workshop address before confirming.": "أدخل عنوان الورشة قبل التأكيد.",
  "No professional was selected. Return to Designers & Services and choose a professional.": "ارجع إلى دليل المصمّمين والخدمات واختر مهنيًا.",
  "No rooms yet": "لا توجد غرف بعد",
  "Please fill in all fields.": "يرجى تعبئة جميع الحقول.",
  "Please enter a valid email address.": "أدخل عنوان بريد إلكتروني صالحًا.",
  "Please enter your email address and password.": "أدخل بريدك الإلكتروني وكلمة المرور.",
  "Enter a valid account email first.": "أدخل بريد الحساب الإلكتروني أولًا.",
  "Incorrect email or password. Create an account first if you are new.": "البريد الإلكتروني أو كلمة المرور غير صحيحة. أنشئ حسابًا إذا كنت مستخدمًا جديدًا.",
  "This account is suspended. Contact the platform administrator.": "هذا الحساب معلّق. تواصل مع إدارة المنصة.",
  "Login successful! Opening your workspace…": "تم تسجيل الدخول. جارٍ فتح مساحة العمل…",
  "Password must be at least 8 characters long.": "يجب أن تتكوّن كلمة المرور من ٨ أحرف على الأقل.",
  "Password must be at least 6 characters.": "يجب أن تتكوّن كلمة المرور من ٦ أحرف على الأقل.",
  "Use at least 8 characters.": "استخدم ٨ أحرف على الأقل.",
  "Please accept the Terms & Conditions to continue.": "وافق على الشروط والأحكام للمتابعة.",
  "I agree to the Terms & Conditions": "أوافق على الشروط والأحكام",
  "Passwords do not match. Please try again.": "كلمتا المرور غير متطابقتين. حاول مرة أخرى.",
  "New passwords do not match.": "كلمتا المرور الجديدتان غير متطابقتين.",
  "Current password is incorrect.": "كلمة المرور الحالية غير صحيحة.",
  "Password updated for this local account.": "تم تحديث كلمة مرور هذا الحساب المحلي.",
  "Choose a valid account type.": "اختر نوع حساب صالحًا.",
  "An account with this email already exists. Please log in.": "يوجد حساب بهذا البريد الإلكتروني. سجّل الدخول.",
  "Account created. Choose your membership plan next…": "تم إنشاء الحساب. اختر خطة العضوية للمتابعة…",
  "Please enter your full name and email address.": "أدخل اسمك الكامل وبريدك الإلكتروني.",
  "Your profile changes have been saved in this browser.": "حُفظت تعديلات ملفك الشخصي في هذا المتصفح.",
  "Notification preferences saved.": "حُفظت تفضيلات الإشعارات.",
  "Privacy settings saved.": "حُفظت إعدادات الخصوصية.",
  "Preferences saved. Style and currency apply to new rooms.": "حُفظت التفضيلات. ينطبق النمط والعملة على الغرف الجديدة.",
  "Choose a profile image smaller than 1 MB.": "اختر صورة ملف شخصي حجمها أقل من ١ ميغابايت.",
  "Please choose an image file.": "اختر ملف صورة.",
  "Profile photo saved in this browser.": "حُفظت صورة الملف الشخصي في هذا المتصفح.",
  "Default currency for new rooms": "العملة الافتراضية للغرف الجديدة",
  "Preferred communication language": "لغة التواصل المفضّلة",
  "Confirm delivery": "تأكيد التسليم",
  "Request changes": "طلب تعديلات",
  "Send change request": "إرسال طلب التعديل",
  "What needs to change?": "ما التعديلات المطلوبة؟",
  "Design file": "ملف التصميم",
  "Share with homeowner": "مشاركة مع صاحب المنزل",
  "Workshop & sample appointments": "مواعيد الورشة والعينات",
  "Workshop visit": "زيارة الورشة",
  "Sample pickup": "استلام عيّنة",
  "Propose appointment": "اقتراح موعد",
  "Workshop address": "عنوان الورشة",
  "Membership Plans": "خطط العضوية",
  "Subscription Account": "حساب الاشتراك",
  "Active Demo": "اشتراك تجريبي نشط",
  "Published": "منشور",
  "Awaiting response": "بانتظار الرد",
  "Awaiting review": "بانتظار المراجعة",
  "Accepted": "مقبول",
  "Declined": "مرفوض",
  "Canceled": "ملغى"
})) phrases.set(en, ar);
  for (const [en, ar] of Object.entries({
  "Nearby stores": "متاجر قريبة",
  "Similar products online": "قطع مشابهة على الإنترنت",
  "Find nearby stores on Google Maps": "ابحث عن متاجر قريبة على خرائط Google",
  "Search other websites": "ابحث في مواقع أخرى",
  "View product": "عرض القطعة",
  "See store for price": "راجع المتجر لمعرفة السعر",
  "Within your budget": "ضمن ميزانيتك",
  "No starter products match these filters.": "ما في قطع مطابقة لهالفلاتر بالكتالوج.",
  "City or neighborhood": "المدينة أو الحي",
  "Maximum price per piece (JOD)": "أعلى سعر للقطعة بالدينار الأردني",
  "Update results": "حدّث النتائج",
  "Open AI Design and choose a furniture recommendation first.": "افتح مخطّط الغرفة واختر قطعة مقترحة أولًا.",
  "Open the map to find stores in this area. Contact the store to check stock.": "افتح الخريطة للبحث عن متاجر بالمنطقة. تحقّق من التوفّر مع المتجر.",
  "Proposed appointment": "الموعد المقترح",
  "Service budget (JOD)": "ميزانية الخدمة بالدينار الأردني",
  "No professional was selected. Return to Designers & Services and choose a professional.": "ارجع إلى دليل المصمّمين والخدمات واختر مهنيًا.",
  "Select a room": "اختر غرفة",
  "Choose On-site visit": "اختر زيارة ميدانية",
  "Choose Remote design": "اختر تصميمًا عن بُعد",
  "Confirm appointment": "تأكيد الموعد",
  "Your request was sent.": "تم إرسال الطلب.",
  "No projects yet.": "لا توجد مشاريع بعد.",
  "Open messages": "افتح الرسائل",
  "View marketplace": "افتح دليل الخدمات",
  "Manual renewal only": "التجديد يدوي فقط",
  "Export subscription report": "تصدير تقرير الاشتراكات",
  "Demo Mode": "الوضع التجريبي",
  "Real collected revenue": "الإيرادات المحصّلة فعليًا",
  "Expired subscriptions": "الاشتراكات المنتهية",
  "Active demo subscriptions": "الاشتراكات التجريبية النشطة"
})) phrases.set(en, ar);
  for (const row of `
+ Add room|+ إضافة غرفة
＋ Add Expense|＋ إضافة مصروف
＋ Post Furniture|＋ نشر قطعة أثاث
A place for your next chapter|مكان لخطوتك القادمة
About your practice|عن عملك المهني
Actual cost (JD)|التكلفة الفعلية (د.أ.)
Actual Expenses (JD)|المصروفات الفعلية (د.أ.)
Add a project note|أضف ملاحظة للمشروع
Add an Expense|أضف مصروفًا
Add your first room|أضف غرفتك الأولى
Additional notes|ملاحظات إضافية
Art Deco|آرت ديكو
Availability|أوقات التوفّر
Available Budget|الميزانية المتاحة
Bed / Mattress|سرير أو مرتبة
Bedroom|غرفة نوم
Bohemian|بوهيمي
Bookings|الحجوزات
Borrow|استعارة
Budget (JD)|الميزانية (د.أ.)
Budget & Lighting|الميزانية والإضاءة
Budget Overview|ملخّص الميزانية
Budget Priority|أولوية الميزانية
Build Furnishing Plan|أنشئ خطة تأثيث
Carpentry|نجارة
Category *|الفئة *
Chair|كرسي
Table lamp|أباجورة طاولة
Choose a colour palette|اختر مجموعة ألوان
Choose a demo account|اختر حسابًا تجريبيًا
Choose your room|اختر غرفتك
City *|المدينة *
City and neighborhood|المدينة والحي
Classic|كلاسيكي
Client Reviews|تقييمات العملاء
Coffee Table|طاولة قهوة
Complaints|الشكاوى
Completion Progress (%)|نسبة الإنجاز (%)
Condition *|الحالة *
Contact Designer|تواصل مع المصمّم
Contact details *|بيانات التواصل *
Content|المحتوى
Currency|العملة
Curtains|ستائر
Decoration|الديكور
Decoration Preferences|تفضيلات الديكور
Decorations|قطع ديكور
Delete Account|حذف الحساب
Description *|الوصف *
Design Requirements|متطلبات التصميم
Designer|المصمّم
Designers & Service Providers|المصمّمون ومزوّدو الخدمات
Desk|مكتب
Dining Room|غرفة طعام
Dining Table|طاولة طعام
Does this room already have furniture?|هل يوجد أثاث في هذه الغرفة؟
Duration (for borrow)|مدة الاستعارة
Email or phone *|البريد الإلكتروني أو الهاتف *
Exchange|مبادلة
Existing Furniture Details|تفاصيل الأثاث الموجود
Expense name|اسم المصروف
Expense Overview|ملخّص المصروفات
Find a Designer|ابحث عن مصمّم
Find this piece|ابحث عن هذه القطعة
Furniture|الأثاث
Furniture Makers|مصنّعو الأثاث
Furniture Needs|احتياجات الأثاث
Furniture photo (optional)|صورة الأثاث (اختيارية)
Furniture title *|عنوان القطعة *
Grid|شبكة
Help a piece find a new home|ساعد قطعة أثاث في إيجاد منزل جديد
Inbox|صندوق الوارد
Incoming Requests|الطلبات الواردة
Industrial|صناعي
Interior Designers|مصمّمون داخليون
Kids Room|غرفة أطفال
Kitchen|مطبخ
Lighting|إضاءة
Lighting Preference|تفضيلات الإضاءة
List|قائمة
Listing type *|نوع الإعلان *
Living Room|غرفة معيشة
Living Room Details|تفاصيل غرفة المعيشة
Make room for new opportunities|أفسح المجال لفرص جديدة
Message|رسالة
Message to the owner|رسالة لصاحب القطعة
Milestones|مراحل المشروع
Minimal|بسيط
Modern|عصري
Office|مكتب
Open Stripe test checkout|افتح صفحة الدفع التجريبي عبر Stripe
Planned cost (JD)|التكلفة المخطّطة (د.أ.)
Platform health|حالة تشغيل المنصّة
Platform Status|حالة المنصّة
Portfolio|معرض الأعمال
Post Furniture|انشر قطعة أثاث
Preferences|التفضيلات
Preferred Colors|الألوان المفضّلة
Preferred date|التاريخ المفضّل
Preferred Style|النمط المفضّل
Preview furniture colours|معاينة ألوان الأثاث
Price in JD (0 = free)|السعر بالدينار الأردني (٠ = مجانًا)
Professional|المهني
Professional Details|بيانات المهني
Profile photo|صورة الملف الشخصي
Profile status|حالة الملف الشخصي
Project details|تفاصيل المشروع
Project Notes & Next Steps|ملاحظات المشروع والخطوات التالية
Project Overview|نظرة عامة على المشروع
Project Summary|ملخّص المشروع
Provider details|بيانات مزوّد الخدمة
Publish Listing|انشر الإعلان
Purchase date|تاريخ الشراء
Quick Actions|إجراءات سريعة
Recent Activity|آخر النشاطات
Records by area|السجلات حسب القسم
Related room|الغرفة المرتبطة
Remove photo|إزالة الصورة
Request a Service|اطلب خدمة
Request to Reuse Furniture|طلب إعادة استخدام الأثاث
Request type *|نوع الطلب *
Reuse|إعادة استخدام
Room Area (m²)|مساحة الغرفة (م²)
Room Height (m) – Optional|ارتفاع الغرفة (م) – اختياري
Room Information|بيانات الغرفة
Room Length (m)|طول الغرفة (م)
Room Name|اسم الغرفة
Room Photo|صورة الغرفة
Room Type|نوع الغرفة
Room Width (m)|عرض الغرفة (م)
Rug|سجادة
Rugs|السجاد
Save draft|حفظ المسودة
Save Note|حفظ الملاحظة
Save Room|حفظ الغرفة
Scandinavian|إسكندنافي
Selected service|الخدمة المختارة
Send Service Request|إرسال طلب الخدمة
Service format|طريقة تقديم الخدمة
Service formats offered|طرق تقديم الخدمة المتاحة
Service Provider & Administrator|مزوّد الخدمة والإدارة
Service Providers|مزوّدو الخدمات
Service request details|تفاصيل طلب الخدمة
Services & Pricing|الخدمات والأسعار
Services and availability|الخدمات وأوقات التوفّر
Shelving / Storage|رفوف أو تخزين
Sofa|كنبة
Sofa / Seating|كنبة أو مقاعد
Sofa & Seating|الكنب والمقاعد
Start clean workspace|ابدأ مساحة عمل فارغة
Storage|التخزين
Stripe Checkout sandbox|بيئة دفع Stripe التجريبية
Submit for review|إرسال للمراجعة
Submit Request|إرسال الطلب
Subscription terms|شروط الاشتراك
Subscriptions & billing|الاشتراكات والفوترة
Table|طاولة
Total home budget (JD)|إجمالي ميزانية المنزل (د.أ.)
Try Another Option|جرّب خيارًا آخر
Use this colour|استخدم هذا اللون
Wall Color|لون الجدار
Wardrobe|خزانة ملابس
What can you exchange?|ما القطعة التي يمكنك مبادلتها؟
You’re signed out|أنت مسجّل خروج
Your city *|مدينتك *
Your Dream Home Begins Here|من هنا يبدأ منزل أحلامك
Your full name *|اسمك الكامل *
Your furnishing plan|خطة تأثيث غرفتك
Your membership, at a glance|لمحة عن عضويتك
Your Rooms|غرفك
My Work|أعمالي
My Profile|ملفي الشخصي
Marketplace|دليل الخدمات
Subscription|الاشتراك
Service Request|طلب خدمة
Search by room or client…|ابحث باسم الغرفة أو العميل…
Search room or designer…|ابحث باسم الغرفة أو المصمّم…
All statuses|جميع الحالات
View Project|عرض المشروع
Project started|بدأ المشروع
Planning|التخطيط
Awaiting confirmation|بانتظار التأكيد
Changes requested|طُلبت تعديلات
Completed|مكتمل
Cancelled|ملغى
Spent|المصروف
Progress|الإنجاز
Active projects|المشاريع النشطة
Total budget|إجمالي الميزانية
Total spent|إجمالي المصروفات
Track client projects, budgets, and delivery.|تابع مشاريع العملاء والميزانيات والتسليم.
Send a Quote|إرسال عرض سعر
Quotes|عروض الأسعار
Delivery Steps|مراحل التسليم
Payment records|سجلات الدفع
Quote title|عنوان عرض السعر
Included work|العمل المشمول
Accept Quote|قبول عرض السعر
Decline quote|رفض عرض السعر
Download quote|تنزيل عرض السعر
Scope of work|نطاق العمل
Quotes received|عروض الأسعار الواردة
Accept request|قبول الطلب
Decline|رفض
Request details|تفاصيل الطلب
Awaiting your response|بانتظار ردّك
Previous requests|الطلبات السابقة
Design Files|ملفات التصميم
Design files|ملفات التصميم
Preview|معاينة
Download|تنزيل
Send for review|إرسال للمراجعة
Find Furniture|ابحث عن الأثاث
Room Design|تصميم الغرفة
Dark mode|الوضع الداكن
My support tickets|تذاكر الدعم الخاصة بي
Send support request|إرسال طلب دعم
No support tickets yet.|لا توجد تذاكر دعم بعد.
Cancelled|ملغى
1. Plans and pricing|١. الخطط والأسعار
2. Scope and benefits|٢. نطاق الخدمة والمزايا
3. Listing approval|٣. اعتماد الإدراج
4. Periods and expiry|٤. المدد والانتهاء
5. Cancellation and plan changes|٥. الإلغاء وتغيير الخطط
6. Demo billing and data|٦. الفوترة التجريبية والبيانات
7. Before accepting real payments|٧. قبل قبول مدفوعات حقيقية
`.trim().split('\n')) {
    const [en, ar] = row.split('|');
    phrases.set(en, ar);
  }
  const normalizedPhrases = new Map([...phrases].map(([en, ar]) =>
    [en.trim().replace(/\s+/g, ' ').toLowerCase(), ar]));
  // Use the same glossary for complete labels and for English phrases embedded
  // in longer descriptions, so the language switch covers the whole page.
  const replacementPhrases = [...normalizedPhrases.entries()]
    .filter(([en]) => en.length > 2)
    .sort((a, b) => b[0].length - a[0].length);
  const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    [/^Welcome back, (.+?)([.!])?$/i, (_, name, mark) => 'أهلًا بعودتك، ' + name + (mark || '')],
    [/^(\d+) new requests?$/i, (_, count) => 'طلبات جديدة: ' + count],
    [/^(\d+) requests? waiting for you$/i, (_, count) => 'طلبات بانتظار ردّك: ' + count],
    [/^(\d+) unread$/i, (_, count) => 'غير مقروءة: ' + count],
    [/^Valid until (.+)$/i, (_, date) => 'صالح لغاية ' + date],
    [/^Start date:\s*(.+)$/i, (_, date) => 'تاريخ البدء: ' + (normalizedPhrases.get(date.toLowerCase()) || date)]
  ];
  function translatedText(content) {
    const normalized = content.replace(/\s+/g, ' ').toLowerCase();
    if (normalizedPhrases.has(normalized)) return normalizedPhrases.get(normalized);
    for (const [pattern, format] of patterns) {
      if (pattern.test(content)) return content.replace(pattern, format);
    }
    let translated = content;
    for (const [english, arabic] of replacementPhrases) {
      const expression = new RegExp('(?<![A-Za-z0-9])' + escapeRegExp(english) + '(?![A-Za-z0-9])', 'gi');
      translated = translated.replace(expression, arabic);
    }
    return translated;
  }
  const originals = new WeakMap();
  const attributes = ['placeholder','aria-label','title','alt'];
  function applyPreferences() {
    root.lang = preferences.language;
    root.dir = preferences.language === 'ar' ? 'rtl' : 'ltr';
    root.dataset.myspaceTheme = preferences.dark ? 'dark' : 'light';
  }
  applyPreferences();

  function localize(target, key, value, update) {
    let history = originals.get(target);
    if (!history) originals.set(target, history = {});
    const previous = history[key];
    const original = previous?.translated === value ? previous.original : value;
    const translated = preferences.language === 'ar'
      ? original.replace(/^(\s*)(.*?)(\s*)$/s, (_, start, content, end) => start + translatedText(content) + end)
      : original;
    history[key] = { original, translated };
    if (translated !== value) update(translated);
  }

  function translatePage() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: node => !node.nodeValue.trim() || node.parentElement?.closest('script,style,textarea,[contenteditable],.ms-interface,.ms-interface-assistant')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    for (let node; (node = walker.nextNode());) {
      if (node.parentElement?.closest('option:not([value])')) {
        const option = node.parentElement.closest('option');
        if (translatedText(option.textContent.trim()) !== option.textContent.trim()) option.setAttribute('value', option.value);
      }
      localize(node, 'text', node.nodeValue, value => { node.nodeValue = value; });
    }
    for (const element of document.querySelectorAll('[placeholder],[aria-label],[title],[alt]')) {
      if (element.closest('.ms-interface,.ms-interface-assistant')) continue;
      for (const name of attributes) {
        if (element.hasAttribute(name)) localize(element, name, element.getAttribute(name), value => element.setAttribute(name, value));
      }
    }
  }

  const entryPoints = {
    'ai':['Room Planner','مخطّط الغرفة','#main','Compare the rule-based options for your saved room.','قارن الخيارات المبنية على قواعد لغرفتك المحفوظة.'],
    'myhome':['Room Planner','مخطّط الغرفة','/ai.html','Open your room to review layout, finishes and budget ideas.','افتح غرفتك لمراجعة التوزيع والتشطيبات والميزانية.'],
    'room-details':['Room Planner','مخطّط الغرفة','/ai.html','Save your room details before comparing design ideas.','احفظ تفاصيل الغرفة قبل مقارنة أفكار التصميم.'],
    'service-request':['Room details for the request','تفاصيل الغرفة للطلب','/myhome.html','Include dimensions, existing furniture, intended work and budget in your request.','أضف القياسات والأثاث الموجود والعمل المطلوب والميزانية إلى طلبك.'],
    'shop':['Furniture suggestions','اقتراحات الأثاث','/ai.html','Review the planner’s furniture categories and check actual piece dimensions before requesting an item.','راجع فئات الأثاث في المخطّط وتحقق من قياسات القطعة قبل طلبها.']
  };
  function mount() {
    const controls = document.createElement('aside');
    controls.className = 'ms-interface';
    const language = document.createElement('button');
    const theme = document.createElement('button');
    language.type = theme.type = 'button';
    language.className = theme.className = 'ms-interface-icon';
    const icon = shape => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shape + '</svg>';
    language.innerHTML = icon('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>');
    const moon = icon('<path d="M20.8 14.2A8.8 8.8 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"/>');
    const sun = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>');
    const preferencesGroup = document.createElement('div');
    preferencesGroup.className = 'ms-navbar-preferences';
    preferencesGroup.append(language, theme);
    const account = document.querySelector('body.site-experience > .top > #account');
    function positionPreferences() {
      if (account) {
        if (preferencesGroup.isConnected) return;
        const accountGroup = document.createElement('div');
        accountGroup.className = 'ms-navbar-account';
        account.before(accountGroup);
        accountGroup.append(preferencesGroup, account);
        return;
      }
      const workspaceToolbar = document.querySelector('.ice-owner-toolbar');
      const adminToolbar = document.querySelector('.admin-utility');
      const header = document.querySelector('body > header:is(.topbar,.navbar,.site-header)');
      const target = workspaceToolbar || adminToolbar || header || document.body;
      if (preferencesGroup.parentElement === target) return;
      preferencesGroup.classList.toggle('ms-preferences-standalone', target === document.body);
      const accountActions = target.querySelector(':scope > .nav-actions, :scope > .utility-account');
      if (accountActions) accountActions.before(preferencesGroup);
      else target.append(preferencesGroup);
    }
    positionPreferences();
    if (!account) {
      new MutationObserver(positionPreferences).observe(document.body, { subtree: true, childList: true });
    }
    const page = location.pathname.split('/').pop().replace(/\.html$/, '');
    const entry = entryPoints[page];
    let help, action, description, link;
    if (entry) {
      help = document.createElement('details');
      action = document.createElement('summary');
      description = document.createElement('p');
      link = document.createElement('a');
      link.href = entry[2] === '#main' ? '/myhome.html' : entry[2];
      help.append(action, description, link);
      controls.append(help);
    }
    function render() {
      applyPreferences();
      const ar = preferences.language === 'ar';
      language.lang = ar ? 'en' : 'ar';
      language.title = ar ? 'Switch to English' : 'التبديل إلى العربية';
      language.setAttribute('aria-label', language.title);
      theme.innerHTML = preferences.dark ? sun : moon;
      theme.title = preferences.dark ? (ar ? 'التبديل إلى الوضع الفاتح' : 'Switch to light mode') : (ar ? 'التبديل إلى الوضع الداكن' : 'Switch to dark mode');
      theme.setAttribute('aria-label', ar ? 'الوضع الداكن' : 'Dark mode');
      theme.setAttribute('aria-pressed', String(preferences.dark));
      if (entry) {
        action.textContent = ar ? 'مساعدة التخطيط' : 'Planning help';
        description.textContent = entry[ar ? 4 : 3];
        link.textContent = entry[ar ? 1 : 0];
      }
      translatePage();
      document.dispatchEvent(new Event('myspace-language-change'));
    }
    function save() {
      try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {}
      render();
    }
    language.onclick = () => { preferences.language = preferences.language === 'ar' ? 'en' : 'ar'; save(); };
    theme.onclick = () => { preferences.dark = !preferences.dark; save(); };
    document.body.append(controls);
    render();
    let pending = false;
    new MutationObserver(records => {
      if (pending || preferences.language !== 'ar' || !records.some(record => !controls.contains(record.target))) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; translatePage(); });
    }).observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  document.addEventListener('DOMContentLoaded', mount, {once:true});
})();

(() => {
  const assistant = document.createElement('script');
  assistant.src = '/myspace-assistant.js?v=assistant-shortcut-scope-2';
  assistant.async = false;
  document.head.append(assistant);
})();
