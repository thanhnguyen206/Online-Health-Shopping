import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Re-seeding VitaCare Health database with 26 products...");

  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // ── USERS ──────────────────────────────────────────────
  const adminHash = await bcrypt.hash("admin123", 10);
  const userHash  = await bcrypt.hash("123456", 10);

  const admin = await prisma.user.create({
    data: { email:"admin@vitacare.vn", name:"Admin VitaCare", passwordHash:adminHash, role:"ADMIN", phone:"0901234567", address:"123 Nguyễn Văn Cừ, Q.5, TP.HCM" }
  });
  const user = await prisma.user.create({
    data: { email:"user@vitacare.vn", name:"Nguyễn Minh Anh", passwordHash:userHash, role:"USER", phone:"0912345678", address:"45 Lê Lợi, Q.1, TP.HCM" }
  });

  // ── CATEGORIES ─────────────────────────────────────────
  const cats = await Promise.all([
    prisma.category.create({ data:{ slug:"vitamins-supplements", nameVi:"Vitamin & Khoáng chất", nameEn:"Vitamins & Minerals", icon:"Pill", descriptionVi:"Bổ sung vi chất thiết yếu mỗi ngày", descriptionEn:"Essential daily micronutrients" } }),
    prisma.category.create({ data:{ slug:"immunity-support",     nameVi:"Tăng cường miễn dịch",  nameEn:"Immunity Support",    icon:"ShieldCheck", descriptionVi:"Hỗ trợ đề kháng tự nhiên", descriptionEn:"Boost natural defenses" } }),
    prisma.category.create({ data:{ slug:"beauty-collagen",      nameVi:"Làm đẹp & Collagen",    nameEn:"Beauty & Collagen",   icon:"Sparkles",    descriptionVi:"Chăm sóc da từ sâu bên trong", descriptionEn:"Nourish skin from within" } }),
    prisma.category.create({ data:{ slug:"medical-devices",      nameVi:"Thiết bị y tế",          nameEn:"Medical Devices",     icon:"Activity",    descriptionVi:"Thiết bị theo dõi sức khỏe tại nhà", descriptionEn:"Home health monitoring" } }),
    prisma.category.create({ data:{ slug:"digestive-health",     nameVi:"Tiêu hóa & Men vi sinh", nameEn:"Digestive Health",    icon:"HeartPulse",  descriptionVi:"Cân bằng hệ vi sinh đường ruột", descriptionEn:"Balance gut microbiome" } }),
    prisma.category.create({ data:{ slug:"herbal-sports",        nameVi:"Thảo dược & Thể thao",   nameEn:"Herbal & Sports",     icon:"Leaf",        descriptionVi:"Thảo mộc thiên nhiên và phục hồi thể lực", descriptionEn:"Natural botanicals and athletic recovery" } }),
  ]);

  const c = {
    vit: cats[0].id, imm: cats[1].id, bty: cats[2].id,
    dev: cats[3].id, dig: cats[4].id, hrb: cats[5].id,
  };

  // ── PRODUCTS (26) ──────────────────────────────────────
  const products = [
    // ── Immunity ──
    {
      slug:"vitamin-c-1000mg-liposomal", nameVi:"Viên uống Vitamin C 1000mg Liposomal", nameEn:"Liposomal Vitamin C 1000mg",
      brand:"VitaPure Labs", price:385000, originalPrice:450000, stock:85,
      imageUrl:"/images/products/vitamin-c.jpg", isFeatured:true, badge:"BESTSELLER", categoryId:c.imm,
      descriptionVi:"Công nghệ Liposome giúp hấp thu Vitamin C gấp 3 lần, dịu nhẹ cho dạ dày.",
      descriptionEn:"Liposomal encapsulation delivers 3× better absorption, gentle on the stomach.",
      ingredientsVi:"Liposomal Vitamin C 1000mg, Tầm xuân 50mg, Bioflavonoids 25mg",
      ingredientsEn:"Liposomal Vitamin C 1000mg, Rosehip 50mg, Bioflavonoids 25mg",
      usageVi:"Uống 1 viên/ngày sau bữa sáng với nhiều nước.",
      usageEn:"Take 1 capsule daily after breakfast with water.",
      benefitsVi:"Tăng cường miễn dịch|Chống oxy hóa|Hỗ trợ collagen|Giảm mệt mỏi",
      benefitsEn:"Strengthens immunity|Antioxidant|Supports collagen|Reduces fatigue",
      rating:4.9, reviewCount:2,
    },
    {
      slug:"zinc-picolinate-50mg", nameVi:"Kẽm Hữu Cơ Zinc Picolinate 50mg", nameEn:"Zinc Picolinate 50mg High Absorption",
      brand:"VitaPure Labs", price:265000, originalPrice:null, stock:75,
      imageUrl:"/images/products/zinc.jpg", isFeatured:false, badge:null, categoryId:c.imm,
      descriptionVi:"Kẽm dạng Picolinate dễ hấp thu, củng cố hàng rào miễn dịch và giảm mụn viêm.",
      descriptionEn:"Highly bioavailable Zinc Picolinate strengthens immune defenses and promotes clear skin.",
      ingredientsVi:"Zinc (as Zinc Picolinate) 50mg",
      ingredientsEn:"Zinc (as Zinc Picolinate) 50mg",
      usageVi:"Uống 1 viên/ngày ngay sau bữa ăn.",
      usageEn:"Take 1 capsule daily immediately after a meal.",
      benefitsVi:"Tăng sức đề kháng|Giảm mụn|Chống oxy hóa|Hấp thu cao",
      benefitsEn:"Boosts immunity|Supports clear skin|Cellular antioxidant|Superior absorption",
      rating:4.7, reviewCount:0,
    },
    {
      slug:"elderberry-immune-syrup", nameVi:"Sirô Cơm Cháy Elderberry Tăng Đề Kháng", nameEn:"Elderberry Immune Support Syrup",
      brand:"HerbLife", price:320000, originalPrice:380000, stock:60,
      imageUrl:"/images/products/elderberry.jpg", isFeatured:false, badge:"NEW", categoryId:c.imm,
      descriptionVi:"Chiết xuất cơm cháy đen (Sambucus nigra) đậm đặc 4:1, giàu Anthocyanin giúp tăng cường miễn dịch tự nhiên và rút ngắn thời gian cảm cúm.",
      descriptionEn:"4:1 Black Elderberry (Sambucus nigra) extract rich in Anthocyanins to boost natural immunity and shorten cold duration.",
      ingredientsVi:"Chiết xuất cơm cháy đen 4:1 (Sambucus nigra) 400mg, Vitamin C 60mg, Kẽm 5mg",
      ingredientsEn:"Black Elderberry 4:1 Extract (Sambucus nigra) 400mg, Vitamin C 60mg, Zinc 5mg",
      usageVi:"Người lớn: 1 thìa (10ml)/ngày. Trẻ em: 5ml/ngày.",
      usageEn:"Adults: 1 tbsp (10ml) daily. Children: 5ml daily.",
      benefitsVi:"Tăng miễn dịch tự nhiên|Giảm thời gian cảm cúm|Giàu Anthocyanin|Không có chất bảo quản nhân tạo",
      benefitsEn:"Boosts natural immunity|Shortens cold duration|Rich in Anthocyanins|No artificial preservatives",
      rating:4.8, reviewCount:0,
    },
    // ── Vitamins & Minerals ──
    {
      slug:"omega-3-fish-oil-1200mg", nameVi:"Dầu Cá Omega-3 Tinh Khiết 1200mg", nameEn:"Ultra Pure Omega-3 Fish Oil 1200mg",
      brand:"NordicHealth", price:520000, originalPrice:610000, stock:60,
      imageUrl:"/images/products/omega-3.jpg", isFeatured:true, badge:"BESTSELLER", categoryId:c.vit,
      descriptionVi:"Chiết xuất từ cá biển sâu Na Uy, chưng cất phân tử loại bỏ kim loại nặng, giàu EPA & DHA.",
      descriptionEn:"Sourced from deep-sea Norwegian fish, molecularly distilled to remove heavy metals.",
      ingredientsVi:"Dầu cá cô đặc 1200mg (EPA 360mg, DHA 240mg), Vitamin E 10 IU",
      ingredientsEn:"Concentrated Fish Oil 1200mg (EPA 360mg, DHA 240mg), Vitamin E 10 IU",
      usageVi:"Uống 1–2 viên/ngày trong hoặc ngay sau bữa ăn.",
      usageEn:"Take 1–2 softgels daily with or after a meal.",
      benefitsVi:"Tim mạch khỏe mạnh|Tăng trí nhớ|Dưỡng mắt|Không gây ợ tanh",
      benefitsEn:"Heart health|Memory support|Eye nourishment|Burp-free coating",
      rating:4.8, reviewCount:1,
    },
    {
      slug:"daily-multivitamin-complete", nameVi:"Vitamin Tổng Hợp Toàn Diện 24 Vi Chất", nameEn:"Complete Daily Multivitamin 24 Nutrients",
      brand:"VitaPure Labs", price:340000, originalPrice:null, stock:90,
      imageUrl:"/images/products/multivitamin.jpg", isFeatured:true, badge:null, categoryId:c.vit,
      descriptionVi:"Công thức cân bằng gồm 24 vitamin và khoáng chất thiết yếu giúp bù đắp thiếu hụt dinh dưỡng hàng ngày.",
      descriptionEn:"Balanced formula with 24 essential vitamins and minerals to bridge daily nutritional gaps.",
      ingredientsVi:"Vitamin A, C, D3 1000IU, E, B1, B2, B6, B12, Folate, Kẽm, Selen, Magie",
      ingredientsEn:"Vitamins A, C, D3 1000IU, E, B1, B2, B6, B12, Folate, Zinc, Selenium, Magnesium",
      usageVi:"Uống 1 viên/ngày cùng bữa ăn.",
      usageEn:"Take 1 tablet daily with a meal.",
      benefitsVi:"24 vi chất/ngày|Chuyển hóa năng lượng|Giảm mệt mỏi|Nam và nữ",
      benefitsEn:"24 daily nutrients|Energy metabolism|Reduces fatigue|Men & women",
      rating:4.7, reviewCount:0,
    },
    {
      slug:"magnesium-glycinate-sleep", nameVi:"Magie Glycinate Hỗ Trợ Giấc Ngủ 400mg", nameEn:"Magnesium Glycinate 400mg Sleep & Calm",
      brand:"NordicHealth", price:410000, originalPrice:460000, stock:48,
      imageUrl:"/images/products/magnesium.jpg", isFeatured:false, badge:"NEW", categoryId:c.vit,
      descriptionVi:"Dạng Magie Bisglycinate chelate sinh khả dụng cao nhất, không kích ứng tiêu hóa, cải thiện giấc ngủ.",
      descriptionEn:"Chelated Magnesium Glycinate offers superior bioavailability without digestive upset.",
      ingredientsVi:"Magnesium Bisglycinate Chelate 400mg, Vitamin B6 5mg",
      ingredientsEn:"Magnesium Bisglycinate Chelate 400mg, Vitamin B6 5mg",
      usageVi:"Uống 2 viên trước khi ngủ 30–60 phút.",
      usageEn:"Take 2 capsules 30–60 minutes before bedtime.",
      benefitsVi:"Ngủ sâu tự nhiên|Giảm chuột rút|Thư giãn thần kinh|Êm dịu dạ dày",
      benefitsEn:"Restful sleep|Reduces cramps|Calms nervous system|Gentle on stomach",
      rating:4.9, reviewCount:0,
    },
    {
      slug:"vitamin-d3-k2-5000iu", nameVi:"Vitamin D3 K2 5000 IU Hỗ Trợ Xương Khớp", nameEn:"Vitamin D3 K2 5000 IU Bone & Immune",
      brand:"VitaPure Labs", price:290000, originalPrice:340000, stock:70,
      imageUrl:"/images/products/vitamin-d3.jpg", isFeatured:false, badge:"SALE", categoryId:c.vit,
      descriptionVi:"Bộ đôi D3+K2 giúp hấp thu Canxi vào xương đúng chỗ, giảm nguy cơ loãng xương và tăng cường miễn dịch.",
      descriptionEn:"D3+K2 duo directs calcium to bones, reduces osteoporosis risk and supports immunity.",
      ingredientsVi:"Vitamin D3 5000IU, Vitamin K2 (MK-7) 100mcg, dầu ô liu",
      ingredientsEn:"Vitamin D3 5000IU, Vitamin K2 (MK-7) 100mcg, olive oil",
      usageVi:"Uống 1 viên/ngày cùng bữa ăn có chất béo.",
      usageEn:"Take 1 softgel daily with a fat-containing meal.",
      benefitsVi:"Xương chắc khỏe|Tăng miễn dịch|Điều hòa Canxi|Dạng dầu hấp thu tốt",
      benefitsEn:"Strong bones|Immune support|Calcium regulation|Oil-based for absorption",
      rating:4.8, reviewCount:0,
    },
    {
      slug:"iron-folate-prenatal", nameVi:"Sắt Hữu Cơ & Axit Folic Cho Bà Bầu", nameEn:"Iron & Folic Acid Prenatal Formula",
      brand:"VitaPure Labs", price:235000, originalPrice:null, stock:55,
      imageUrl:"/images/products/iron-folate.jpg", isFeatured:false, badge:null, categoryId:c.vit,
      descriptionVi:"Sắt dạng Bisglycinate không gây táo bón kết hợp Folate, B12 thiết yếu cho thai kỳ khỏe mạnh.",
      descriptionEn:"Gentle Bisglycinate Iron with Folate and B12 essential for healthy pregnancy.",
      ingredientsVi:"Sắt (Bisglycinate) 27mg, Axit Folic 800mcg, Vitamin B12 25mcg",
      ingredientsEn:"Iron (Bisglycinate) 27mg, Folic Acid 800mcg, Vitamin B12 25mcg",
      usageVi:"Uống 1 viên/ngày vào buổi sáng hoặc theo chỉ dẫn của bác sĩ.",
      usageEn:"Take 1 tablet daily in the morning or as directed by your doctor.",
      benefitsVi:"Ngăn thiếu máu thai kỳ|Phát triển não bộ thai nhi|Không gây táo bón|Hấp thu cao",
      benefitsEn:"Prevents anemia|Fetal brain development|No constipation|High absorption",
      rating:4.7, reviewCount:0,
    },
    {
      slug:"glucosamine-chondroitin-msm", nameVi:"Viên Uống Bổ Khớp Glucosamine & MSM", nameEn:"Glucosamine Chondroitin & MSM Joint Care",
      brand:"JointFlex", price:580000, originalPrice:650000, stock:34,
      imageUrl:"/images/products/glucosamine.jpg", isFeatured:false, badge:null, categoryId:c.vit,
      descriptionVi:"Bộ 3 Glucosamine 1500mg + Chondroitin + MSM tái tạo sụn khớp và giảm đau cứng khớp.",
      descriptionEn:"Triple-action Glucosamine 1500mg + Chondroitin + MSM for cartilage repair and mobility.",
      ingredientsVi:"Glucosamine Sulfate 1500mg, Chondroitin Sulfate 1200mg, MSM 500mg",
      ingredientsEn:"Glucosamine Sulfate 1500mg, Chondroitin Sulfate 1200mg, MSM 500mg",
      usageVi:"Uống 2 viên/ngày chia 2 lần sau bữa ăn.",
      usageEn:"Take 2 tablets daily in divided doses after meals.",
      benefitsVi:"Tái tạo sụn|Giảm đau khớp|Tăng linh hoạt|Người cao tuổi & thể thao",
      benefitsEn:"Cartilage repair|Joint pain relief|Improves mobility|Seniors & athletes",
      rating:4.8, reviewCount:0,
    },
    {
      slug:"biotin-hair-nail-5000mcg", nameVi:"Biotin 5000mcg Mọc Tóc & Nuôi Dưỡng Móng", nameEn:"Biotin 5000mcg Hair & Nail Growth",
      brand:"DermaGlow", price:195000, originalPrice:230000, stock:80,
      imageUrl:"/images/products/biotin.jpg", isFeatured:false, badge:"SALE", categoryId:c.vit,
      descriptionVi:"Biotin liều cao giúp giảm rụng tóc, kích thích mọc tóc mới và tăng cường sức bền móng tay/chân.",
      descriptionEn:"High-dose Biotin reduces hair loss, stimulates new growth and strengthens brittle nails.",
      ingredientsVi:"Biotin (Vitamin B7) 5000mcg",
      ingredientsEn:"Biotin (Vitamin B7) 5000mcg",
      usageVi:"Uống 1 viên/ngày cùng bữa ăn.",
      usageEn:"Take 1 capsule daily with food.",
      benefitsVi:"Giảm rụng tóc|Kích mọc tóc mới|Móng chắc không gãy|An toàn dùng lâu dài",
      benefitsEn:"Reduces hair loss|Stimulates growth|Stronger nails|Safe long-term",
      rating:4.6, reviewCount:0,
    },
    // ── Beauty & Collagen ──
    {
      slug:"marine-collagen-hyaluronic", nameVi:"Collagen Cá Biển Thủy Phân & Hyaluronic Acid", nameEn:"Hydrolyzed Marine Collagen + Hyaluronic Acid",
      brand:"DermaGlow", price:690000, originalPrice:790000, stock:42,
      imageUrl:"/images/products/collagen.jpg", isFeatured:true, badge:"SALE", categoryId:c.bty,
      descriptionVi:"Collagen Peptide 2000 Da kết hợp Hyaluronic Acid và Vitamin C cải thiện độ đàn hồi da và cấp ẩm sâu.",
      descriptionEn:"Ultra-low 2000Da marine collagen peptides with Hyaluronic Acid and Vitamin C for firmer, hydrated skin.",
      ingredientsVi:"Collagen Cá Biển thủy phân 5000mg, Hyaluronic Acid 100mg, Vitamin C 60mg, Biotin 500mcg",
      ingredientsEn:"Hydrolyzed Marine Collagen 5000mg, Hyaluronic Acid 100mg, Vitamin C 60mg, Biotin 500mcg",
      usageVi:"Pha 1 muỗng (6g) với 200ml nước mỗi sáng.",
      usageEn:"Mix 1 scoop (6g) with 200ml water every morning.",
      benefitsVi:"Da đàn hồi & săn chắc|Cấp ẩm sâu|Tóc & móng khỏe|Vị thanh nhẹ",
      benefitsEn:"Firmer skin|Deep hydration|Hair & nail health|Mild taste",
      rating:4.9, reviewCount:1,
    },
    {
      slug:"glutathione-whitening-600mg", nameVi:"Glutathione 600mg Làm Sáng Da Chống Lão Hóa", nameEn:"Glutathione 600mg Skin Brightening Anti-Aging",
      brand:"DermaGlow", price:550000, originalPrice:640000, stock:38,
      imageUrl:"/images/products/glutathione.jpg", isFeatured:false, badge:"BESTSELLER", categoryId:c.bty,
      descriptionVi:"Glutathione liều cao kết hợp Alpha Lipoic Acid giúp làm sáng đều màu da, chống oxy hóa tế bào và làm chậm quá trình lão hóa.",
      descriptionEn:"High-dose Glutathione with Alpha Lipoic Acid brightens skin tone, fights cellular oxidation and slows aging.",
      ingredientsVi:"L-Glutathione 600mg, Alpha Lipoic Acid 100mg, Vitamin C 500mg",
      ingredientsEn:"L-Glutathione 600mg, Alpha Lipoic Acid 100mg, Vitamin C 500mg",
      usageVi:"Uống 1 viên/ngày trước bữa ăn 30 phút.",
      usageEn:"Take 1 capsule daily 30 minutes before a meal.",
      benefitsVi:"Làm sáng đều da|Chống oxy hóa tế bào|Chống lão hóa|Hỗ trợ gan",
      benefitsEn:"Brightens skin tone|Cellular antioxidant|Anti-aging|Liver support",
      rating:4.7, reviewCount:0,
    },
    {
      slug:"evening-primrose-oil-1000mg", nameVi:"Tinh Dầu Hoa Anh Thảo 1000mg GLA", nameEn:"Evening Primrose Oil 1000mg GLA",
      brand:"NordicHealth", price:360000, originalPrice:420000, stock:45,
      imageUrl:"/images/products/primrose.jpg", isFeatured:false, badge:null, categoryId:c.bty,
      descriptionVi:"Giàu GLA (Gamma-Linolenic Acid) hỗ trợ cân bằng hormone, giảm triệu chứng PMS và nuôi dưỡng da từ bên trong.",
      descriptionEn:"Rich in GLA (Gamma-Linolenic Acid) to balance hormones, ease PMS symptoms and nourish skin from within.",
      ingredientsVi:"Dầu Hoa Anh Thảo (20% GLA) 1000mg, Vitamin E 15 IU",
      ingredientsEn:"Evening Primrose Oil (20% GLA) 1000mg, Vitamin E 15 IU",
      usageVi:"Uống 1–2 viên/ngày cùng bữa ăn.",
      usageEn:"Take 1–2 softgels daily with a meal.",
      benefitsVi:"Cân bằng hormone|Giảm PMS|Da mịn ẩm|Hỗ trợ viêm khớp",
      benefitsEn:"Hormone balance|Eases PMS|Skin nourishment|Joint anti-inflammatory",
      rating:4.6, reviewCount:0,
    },
    // ── Medical Devices ──
    {
      slug:"digital-blood-pressure-monitor", nameVi:"Máy Đo Huyết Áp Bắp Tay Điện Tử Pro", nameEn:"Digital Upper Arm Blood Pressure Monitor Pro",
      brand:"MedTech Care", price:1150000, originalPrice:1350000, stock:25,
      imageUrl:"/images/products/bp-monitor.jpg", isFeatured:true, badge:"BESTSELLER", categoryId:c.dev,
      descriptionVi:"Công nghệ dao động thế hệ mới cho kết quả chuẩn lâm sàng, màn hình LCD cỡ lớn và cảnh báo nhịp tim bất thường.",
      descriptionEn:"Next-gen oscillometric technology, clinically accurate with large LCD and irregular heartbeat detection.",
      ingredientsVi:"Thân máy, Vòng bít M-L (22–42cm), Cáp USB-C, 4 pin AA, Túi đựng",
      ingredientsEn:"Monitor unit, Wide-range cuff (22–42cm), USB-C cable, 4× AA batteries, Pouch",
      usageVi:"Ngồi nghỉ 5 phút, quấn vòng bít ngang tim, nhấn Start.",
      usageEn:"Rest 5 minutes, wrap cuff at heart level, press Start.",
      benefitsVi:"Chính xác chuẩn y khoa|Phát hiện nhịp tim bất thường|Bộ nhớ 2 người|Bảo hành 3 năm",
      benefitsEn:"Clinically validated|Irregular heartbeat alert|2-user memory|3-year warranty",
      rating:4.9, reviewCount:1,
    },
    {
      slug:"infrared-forehead-thermometer", nameVi:"Nhiệt Kế Hồng Ngoại Đo Trán Không Chạm", nameEn:"Non-Contact Infrared Forehead Thermometer",
      brand:"MedTech Care", price:590000, originalPrice:680000, stock:38,
      imageUrl:"/images/products/thermometer.jpg", isFeatured:false, badge:"SALE", categoryId:c.dev,
      descriptionVi:"Đo thân nhiệt trong 1 giây không tiếp xúc, an toàn vệ sinh cho trẻ em, màn hình đổi màu cảnh báo sốt.",
      descriptionEn:"1-second hygienic no-contact reading, safe for infants with color-coded fever alarm.",
      ingredientsVi:"Nhiệt kế hồng ngoại, 2 pin AAA, Hướng dẫn song ngữ",
      ingredientsEn:"Infrared thermometer, 2× AAA batteries, Bilingual manual",
      usageVi:"Hướng cảm biến cách giữa trán 2–3cm và nhấn nút đo.",
      usageEn:"Aim sensor 2–3cm from center of forehead and pull trigger.",
      benefitsVi:"Đo siêu nhanh 1 giây|Cảnh báo 3 màu|Đo sữa & phòng|Chế độ im lặng",
      benefitsEn:"1-second reading|3-color alarm|Milk & room mode|Silent night mode",
      rating:4.8, reviewCount:0,
    },
    {
      slug:"fingertip-pulse-oximeter", nameVi:"Máy Đo Nồng Độ Oxy SpO2 Kẹp Ngón Tay", nameEn:"Fingertip Pulse Oximeter SpO2 Monitor",
      brand:"MedTech Care", price:395000, originalPrice:450000, stock:40,
      imageUrl:"/images/products/oximeter.jpg", isFeatured:false, badge:"NEW", categoryId:c.dev,
      descriptionVi:"Đo nồng độ oxy trong máu (SpO2) và nhịp tim chỉ trong 10 giây, màn hình OLED hiển thị rõ nét.",
      descriptionEn:"Measures blood oxygen (SpO2) and pulse rate in 10 seconds with vivid OLED display.",
      ingredientsVi:"Máy SpO2, 2 pin AAA, Dây đeo, Túi bảo vệ",
      ingredientsEn:"SpO2 device, 2× AAA batteries, Lanyard, Protective pouch",
      usageVi:"Kẹp vào ngón trỏ, bật máy và đọc kết quả sau 10 giây.",
      usageEn:"Clip onto index finger, turn on and read results after 10 seconds.",
      benefitsVi:"Đo SpO2 & nhịp tim|Chính xác ±2%|OLED sáng rõ|Nhỏ gọn tiện mang",
      benefitsEn:"SpO2 & pulse rate|±2% accuracy|Bright OLED|Compact & portable",
      rating:4.8, reviewCount:0,
    },
    {
      slug:"mesh-nebulizer-inhaler", nameVi:"Máy Xông Mũi Họng Siêu Âm Mesh", nameEn:"Portable Mesh Nebulizer Inhaler",
      brand:"MedTech Care", price:780000, originalPrice:920000, stock:20,
      imageUrl:"/images/products/nebulizer.jpg", isFeatured:false, badge:"SALE", categoryId:c.dev,
      descriptionVi:"Công nghệ Mesh siêu âm không ồn, hạt sương mịn 5 micron thẩm thấu sâu vào đường hô hấp, dùng được cho cả trẻ em.",
      descriptionEn:"Silent ultrasonic Mesh technology with 5-micron fine mist for deep respiratory penetration, suitable for all ages.",
      ingredientsVi:"Máy nebulizer, 2 mặt nạ (người lớn & trẻ em), Ống dây, Cáp USB-C",
      ingredientsEn:"Nebulizer unit, 2 masks (adult & child), Tubing, USB-C cable",
      usageVi:"Cho thuốc vào buồng chứa, chọn mặt nạ phù hợp và bật máy.",
      usageEn:"Fill the medicine cup, select appropriate mask and power on.",
      benefitsVi:"Siêu âm không ồn|Hạt mịn 5 micron|Cho trẻ em & người lớn|Pin sạc tiện lợi",
      benefitsEn:"Silent ultrasonic|5-micron fine mist|Kids & adults|Rechargeable battery",
      rating:4.7, reviewCount:0,
    },
    // ── Digestive Health ──
    {
      slug:"probiotic-50-billion-cfu", nameVi:"Men Vi Sinh 50 Tỷ Lợi Khuẩn 12 Chủng", nameEn:"Probiotic 50 Billion CFU 12-Strain",
      brand:"BioBalance", price:440000, originalPrice:null, stock:55,
      imageUrl:"/images/products/probiotics.jpg", isFeatured:true, badge:"NEW", categoryId:c.dig,
      descriptionVi:"50 tỷ lợi khuẩn sống từ 12 chủng + Prebiotic FOS cân bằng vi sinh đường ruột và giảm đầy hơi.",
      descriptionEn:"50 billion live cultures across 12 strains plus Prebiotic FOS to restore gut balance and ease bloating.",
      ingredientsVi:"12 chủng Lactobacillus & Bifidobacterium (50B CFU), Inulin & FOS 200mg",
      ingredientsEn:"12-Strain Lactobacillus & Bifidobacterium (50B CFU), Inulin & FOS 200mg",
      usageVi:"Uống 1 viên/ngày trước bữa sáng 15–30 phút.",
      usageEn:"Take 1 delayed-release capsule 15–30 minutes before breakfast.",
      benefitsVi:"Cân bằng vi sinh|Giảm đầy bụng|Miễn dịch ruột|Viên kháng axit",
      benefitsEn:"Gut flora balance|Relieves bloating|Gut immunity|Acid-resistant",
      rating:4.7, reviewCount:0,
    },
    {
      slug:"digestive-enzyme-complex", nameVi:"Men Tiêu Hóa Toàn Diện 18 Enzyme", nameEn:"Comprehensive Digestive Enzyme Complex 18 Types",
      brand:"BioBalance", price:310000, originalPrice:360000, stock:50,
      imageUrl:"/images/products/enzymes.jpg", isFeatured:false, badge:null, categoryId:c.dig,
      descriptionVi:"Tổ hợp 18 loại enzyme tiêu hóa (Amylase, Protease, Lipase, Lactase...) giúp phân giải tối ưu tinh bột, đạm, chất béo và lactose.",
      descriptionEn:"18 digestive enzymes (Amylase, Protease, Lipase, Lactase...) for optimal breakdown of carbs, protein, fat and lactose.",
      ingredientsVi:"Amylase 10000 DU, Protease 40000 HUT, Lipase 1000 FIP, Lactase 1000 ALU, + 14 enzyme khác",
      ingredientsEn:"Amylase 10000 DU, Protease 40000 HUT, Lipase 1000 FIP, Lactase 1000 ALU, + 14 more enzymes",
      usageVi:"Uống 1 viên ngay trước hoặc trong bữa ăn chính.",
      usageEn:"Take 1 capsule just before or at the start of each main meal.",
      benefitsVi:"Tiêu hóa toàn diện|Giảm đầy, khó tiêu|Hỗ trợ dung nạp lactose|Tăng hấp thu dưỡng chất",
      benefitsEn:"Full-spectrum digestion|Eases bloating|Lactose support|Improves nutrient absorption",
      rating:4.6, reviewCount:0,
    },
    {
      slug:"psyllium-husk-fiber", nameVi:"Chất Xơ Vỏ Hạt Mã Đề Psyllium Husk", nameEn:"Organic Psyllium Husk Fiber 500g",
      brand:"HerbLife", price:245000, originalPrice:null, stock:65,
      imageUrl:"/images/products/psyllium.jpg", isFeatured:false, badge:null, categoryId:c.dig,
      descriptionVi:"Vỏ hạt mã đề hữu cơ 100% giàu chất xơ hòa tan, hỗ trợ điều hòa đường huyết, giảm cholesterol và cải thiện nhu động ruột.",
      descriptionEn:"100% organic psyllium husk rich in soluble fiber to regulate blood sugar, lower cholesterol and improve gut motility.",
      ingredientsVi:"Vỏ hạt mã đề (Plantago ovata) hữu cơ 100%",
      ingredientsEn:"100% Organic Psyllium Husk (Plantago ovata)",
      usageVi:"Pha 1 thìa (5g) với 240ml nước, khuấy đều và uống ngay trước khi bữa ăn.",
      usageEn:"Stir 1 tsp (5g) into 240ml water and drink immediately before meals.",
      benefitsVi:"Điều hòa đường huyết|Giảm cholesterol|Hỗ trợ táo bón|No gluten",
      benefitsEn:"Blood sugar regulation|Lowers cholesterol|Constipation relief|Gluten-free",
      rating:4.7, reviewCount:0,
    },
    // ── Herbal & Sports ──
    {
      slug:"organic-chamomile-ginger-tea", nameVi:"Trà Thảo Mộc Hoa Cúc & Gừng Hữu Cơ", nameEn:"Organic Chamomile & Ginger Wellness Tea",
      brand:"HerbLife", price:195000, originalPrice:230000, stock:110,
      imageUrl:"/images/products/herbal-tea.jpg", isFeatured:false, badge:"SALE", categoryId:c.hrb,
      descriptionVi:"100% thảo mộc hữu cơ sấy lạnh giữ tinh dầu tự nhiên, giúp thư giãn và thanh lọc cơ thể mỗi tối.",
      descriptionEn:"100% freeze-dried organic botanicals preserving natural essential oils for evening relaxation and gentle detox.",
      ingredientsVi:"Hoa cúc La Mã 50%, Gừng sẻ 30%, Sả chanh 15%, Cam thảo 5%",
      ingredientsEn:"Organic Roman Chamomile 50%, Ginger Root 30%, Lemongrass 15%, Licorice 5%",
      usageVi:"Hãm 1 túi với 250ml nước sôi trong 5 phút.",
      usageEn:"Steep 1 bag in 250ml boiling water for 5 minutes.",
      benefitsVi:"Hữu cơ, không caffeine|Thư giãn, dễ ngủ|Ấm bụng, hỗ trợ tiêu hóa|30 túi lọc",
      benefitsEn:"Organic caffeine-free|Calms mind, aids sleep|Warms stomach|30 pyramid bags",
      rating:4.8, reviewCount:0,
    },
    {
      slug:"whey-protein-isolate-vanilla", nameVi:"Đạm Whey Isolate Tinh Khiết Vị Vani", nameEn:"Pure Whey Protein Isolate Vanilla 1kg",
      brand:"ProFit Nutrition", price:1290000, originalPrice:1450000, stock:30,
      imageUrl:"/images/products/protein.jpg", isFeatured:false, badge:"BESTSELLER", categoryId:c.hrb,
      descriptionVi:"27g protein tinh khiết mỗi khẩu phần, ít đường, không lactose, phục hồi cơ nhanh sau tập.",
      descriptionEn:"27g ultra-filtered protein isolate per serving, low sugar, lactose-free for rapid muscle recovery.",
      ingredientsVi:"Whey Protein Isolate 92%, BCAA tự nhiên 6g, Protease, Hương Vani tự nhiên",
      ingredientsEn:"Whey Protein Isolate 92%, Natural BCAAs 6g, Protease Enzyme, Natural Vanilla",
      usageVi:"Pha 1 muỗng (30g) với 250ml nước lạnh hoặc sữa hạnh nhân sau tập.",
      usageEn:"Shake 1 scoop (30g) with 250ml cold water or almond milk post-workout.",
      benefitsVi:"27g protein/lần|Phục hồi cơ nhanh|Ít lactose|Hương vani thơm ngon",
      benefitsEn:"27g protein/serving|Fast muscle recovery|Low lactose|Delicious vanilla",
      rating:4.8, reviewCount:0,
    },
    {
      slug:"cordyceps-reishi-energy", nameVi:"Đông Trùng Hạ Thảo & Linh Chi Tăng Sinh Lực", nameEn:"Cordyceps & Reishi Mushroom Energy Complex",
      brand:"HerbLife", price:720000, originalPrice:850000, stock:28,
      imageUrl:"/images/products/cordyceps.jpg", isFeatured:false, badge:null, categoryId:c.hrb,
      descriptionVi:"Bộ đôi thảo dược quý Đông Trùng Hạ Thảo (Cordyceps sinensis) + Linh Chi (Ganoderma lucidum) chiết xuất 10:1 tăng cường sinh lực, hỗ trợ miễn dịch và bảo vệ gan.",
      descriptionEn:"Premium Cordyceps sinensis + Ganoderma lucidum 10:1 extracts for sustained energy, immune support and liver protection.",
      ingredientsVi:"Đông Trùng Hạ Thảo chiết xuất 10:1 400mg, Linh Chi chiết xuất 10:1 300mg, Vitamin B6 5mg",
      ingredientsEn:"Cordyceps sinensis 10:1 Extract 400mg, Ganoderma lucidum 10:1 Extract 300mg, Vitamin B6 5mg",
      usageVi:"Uống 2 viên/ngày vào buổi sáng cùng bữa ăn.",
      usageEn:"Take 2 capsules daily in the morning with food.",
      benefitsVi:"Tăng sinh lực & sức bền|Hỗ trợ miễn dịch|Bảo vệ gan|Giảm mệt mỏi mãn tính",
      benefitsEn:"Sustained energy & endurance|Immune support|Liver protection|Reduces chronic fatigue",
      rating:4.8, reviewCount:0,
    },
    {
      slug:"milk-thistle-silymarin-liver", nameVi:"Cây Kế Sữa Silymarin 400mg Giải Độc Gan", nameEn:"Milk Thistle Silymarin 400mg Liver Detox",
      brand:"HerbLife", price:285000, originalPrice:330000, stock:52,
      imageUrl:"/images/products/milk-thistle.jpg", isFeatured:false, badge:null, categoryId:c.hrb,
      descriptionVi:"Silymarin chuẩn hóa 80% từ cây Kế Sữa (Silybum marianum) bảo vệ tế bào gan, hỗ trợ giải độc và tái tạo gan.",
      descriptionEn:"Standardized 80% Silymarin from Milk Thistle (Silybum marianum) protects liver cells and supports detoxification.",
      ingredientsVi:"Silymarin chuẩn hóa 80% (từ Cây Kế Sữa) 400mg",
      ingredientsEn:"Standardized 80% Silymarin (from Milk Thistle) 400mg",
      usageVi:"Uống 1 viên 2–3 lần/ngày trước bữa ăn 15 phút.",
      usageEn:"Take 1 capsule 2–3 times daily 15 minutes before meals.",
      benefitsVi:"Bảo vệ tế bào gan|Hỗ trợ giải độc|Tái tạo gan|An toàn dùng lâu dài",
      benefitsEn:"Liver cell protection|Detox support|Liver regeneration|Safe long-term use",
      rating:4.7, reviewCount:0,
    },
    {
      slug:"electrolyte-hydration-tablets", nameVi:"Viên Sủi Điện Giải & Vitamin C Phục Hồi Nước", nameEn:"Electrolyte & Vitamin C Effervescent Hydration",
      brand:"ProFit Nutrition", price:165000, originalPrice:195000, stock:95,
      imageUrl:"/images/products/electrolyte.jpg", isFeatured:false, badge:"NEW", categoryId:c.hrb,
      descriptionVi:"Viên sủi bù điện giải nhanh sau thể thao hoặc tiêu chảy, kết hợp Vitamin C, kẽm giúp hồi phục và tăng đề kháng.",
      descriptionEn:"Rapid electrolyte replenishment after sports or illness with Vitamin C and Zinc for fast recovery.",
      ingredientsVi:"Natri 230mg, Kali 150mg, Magie 50mg, Canxi 30mg, Vitamin C 500mg, Kẽm 5mg",
      ingredientsEn:"Sodium 230mg, Potassium 150mg, Magnesium 50mg, Calcium 30mg, Vitamin C 500mg, Zinc 5mg",
      usageVi:"Hòa tan 1 viên trong 500ml nước lọc, uống từ từ.",
      usageEn:"Dissolve 1 tablet in 500ml water and drink gradually.",
      benefitsVi:"Bù nước & điện giải nhanh|Giảm chuột rút|Tăng sức bền|Vị chanh sảng khoái",
      benefitsEn:"Fast rehydration|Prevents cramps|Boosts endurance|Refreshing lemon taste",
      rating:4.6, reviewCount:0,
    },
    {
      slug:"curcumin-bioperine-anti-inflammatory", nameVi:"Nghệ Curcumin C3 Complex & Bioperine Kháng Viêm", nameEn:"Curcumin C3 Complex & BioPerine Anti-Inflammatory",
      brand:"VitaPure Labs", price:430000, originalPrice:490000, stock:48,
      imageUrl:"/images/products/curcumin.jpg", isFeatured:false, badge:null, categoryId:c.hrb,
      descriptionVi:"Curcumin chuẩn hóa C3 Complex 95% + Bioperine (Piperine 5mg) tăng sinh khả dụng lên 20 lần, kháng viêm mạnh và bảo vệ dạ dày.",
      descriptionEn:"Standardized Curcumin C3 Complex 95% + BioPerine (Piperine 5mg) boosts bioavailability 20×, powerful anti-inflammatory.",
      ingredientsVi:"Curcumin C3 Complex (95% Curcuminoids) 500mg, BioPerine (Piperine) 5mg",
      ingredientsEn:"Curcumin C3 Complex (95% Curcuminoids) 500mg, BioPerine (Piperine) 5mg",
      usageVi:"Uống 1 viên 2 lần/ngày cùng bữa ăn có chất béo.",
      usageEn:"Take 1 capsule twice daily with a fat-containing meal.",
      benefitsVi:"Kháng viêm mạnh|Chống oxy hóa|Bảo vệ dạ dày|Hấp thu gấp 20 lần thường",
      benefitsEn:"Powerful anti-inflammatory|Antioxidant|Stomach protection|20× better absorption",
      rating:4.8, reviewCount:0,
    },
  ];

  // Insert products
  const productMap: Record<string, string> = {};
  for (const p of products) {
    const created = await prisma.product.create({ data: p });
    productMap[p.slug] = created.id;
  }

  // ── SAMPLE REVIEWS ─────────────────────────────────────
  await prisma.review.createMany({ data: [
    { rating:5, comment:"Uống rất êm dạ dày, không bị chua. Giao hàng nhanh, đóng gói cẩn thận!", userId:user.id, productId:productMap["vitamin-c-1000mg-liposomal"] },
    { rating:5, comment:"Great absorption, zero stomach upset. Highly recommended!", userId:admin.id, productId:productMap["vitamin-c-1000mg-liposomal"] },
    { rating:5, comment:"Dầu cá trong veo, không ợ tanh. Bố mẹ mình dùng rất hợp.", userId:user.id, productId:productMap["omega-3-fish-oil-1200mg"] },
    { rating:5, comment:"Collagen dễ uống, da ẩm mịn hơn hẳn sau 1 tháng.", userId:user.id, productId:productMap["marine-collagen-hyaluronic"] },
    { rating:5, comment:"Máy đo màn hình to, người lớn tuổi tự dùng được rất tiện.", userId:user.id, productId:productMap["digital-blood-pressure-monitor"] },
    { rating:5, comment:"SpO2 accurate, quick read, great value for money!", userId:admin.id, productId:productMap["fingertip-pulse-oximeter"] },
  ]});

  // ── SAMPLE ORDERS ──────────────────────────────────────
  await prisma.order.create({ data: {
    orderNumber:"VC-20261128-001", userId:user.id,
    customerName:"Nguyễn Minh Anh", customerPhone:"0912345678",
    shippingAddress:"45 Lê Lợi, Q.1, TP.HCM",
    paymentMethod:"COD", status:"DELIVERED",
    subtotal:905000, shippingFee:0, totalAmount:905000,
    note:"Giao giờ hành chính",
    items: { create: [
      { productId:productMap["vitamin-c-1000mg-liposomal"], quantity:1, priceAtPurchase:385000 },
      { productId:productMap["omega-3-fish-oil-1200mg"],    quantity:1, priceAtPurchase:520000 },
    ]},
  }});
  await prisma.order.create({ data: {
    orderNumber:"VC-20261129-002", userId:user.id,
    customerName:"Nguyễn Minh Anh", customerPhone:"0912345678",
    shippingAddress:"45 Lê Lợi, Q.1, TP.HCM",
    paymentMethod:"BANK_TRANSFER", status:"CONFIRMED",
    subtotal:1240000, shippingFee:0, totalAmount:1240000,
    items: { create: [
      { productId:productMap["marine-collagen-hyaluronic"],        quantity:1, priceAtPurchase:690000 },
      { productId:productMap["digital-blood-pressure-monitor"], quantity:1, priceAtPurchase:1150000 - 700000 },
      { productId:productMap["probiotic-50-billion-cfu"],           quantity:1, priceAtPurchase:440000 },
    ]},
  }});

  console.log(`Seed completed: 26 products, 6 reviews, 2 orders.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
