-- Fill in the existing Continental 275/60R20 2026 row (id 712, sku 930-F) with model, specs, photos and price.
UPDATE tires SET
  pattern='CrossContact H/T',
  utqg='116H Extra Load (XL)',
  warranty='5 Years Bahwan / ٥ سنوات بهوان',
  dotYear='2026',
  images='["/tyres/continental-crosscontact-ht-275-60r20-1.jpg","/tyres/continental-crosscontact-ht-275-60r20-2.jpg","/tyres/continental-crosscontact-ht-275-60r20-3.jpg","/tyres/continental-crosscontact-ht-275-60r20-4.jpg","/tyres/continental-crosscontact-ht-275-60r20-5.jpg","/tyres/continental-crosscontact-ht-275-60r20-6.jpg"]',
  desc_fa='کونتیننتال CrossContact H/T ساخت جمهوری چک، سایز 275/60R20 116H XL، تولید ۲۰۲۶ با ضمانت ۵ ساله‌ی بهوان (نماینده). لاستیک جاده‌ای برای شاسی‌بلند و پیکاپ، با علامت M+S. قیمت هر حلقه ۸۸ ریال.',
  desc_ar='كونتيننتال CrossContact H/T صنع جمهورية التشيك، مقاس 275/60R20 116H XL، إنتاج 2026 مع ضمان بهوان (الوكيل) 5 سنوات. إطار طرق للسيارات الرياضية متعددة الاستخدامات والبيك أب، بعلامة M+S. السعر 88 ر.ع. للإطار الواحد.',
  desc_en='Continental CrossContact H/T, made in the Czech Republic, 275/60R20 116H XL, 2026 production, 5-year Bahwan (agent) warranty. Highway tyre for SUVs and pickups, M+S marked. 88 OMR per tyre.',
  origin='CZ', treadwear='740', traction='A', temperature='A',
  lbl_fuel='D', lbl_wet='C',
  label_img='/tyres/continental-crosscontact-ht-275-60r20-label.jpg',
  price=88, offer=NULL, in_stock=1
WHERE id=712;
