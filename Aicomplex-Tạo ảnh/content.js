/* ============================================================
   AICOMPLEX - Chrome Extension Content Script v2
   Flow Integration: upload ảnh + gõ prompt + chọn setting + run
   ============================================================ */
(function () {
  if (window.__AICOMPLEX_LOADED__) return;
  window.__AICOMPLEX_LOADED__ = true;

  // ==================== DỮ LIỆU CÁC LỰA CHỌN ====================
  // Mỗi lựa chọn có {label} hiển thị ngắn gọn trong dropdown, {value} là nội dung đầy đủ đẩy vào prompt
  const BOI_CANH_LIST = [
    {
      label: "Đường phố Việt Nam",
      value: "nằm trên đường phố Việt Nam"
    },
    {
      label: "Làng quê Việt Nam",
      value: "ở vùng làng quê Việt Nam"
    },
    {
      label: "Vườn châu Âu rộng",
      value: "nằm trong vườn châu Âu rộng, lối đi lát đá, tượng thần và cây cắt tỉa hình khối"
    },
    {
      label: "Biệt thự KĐT Hà Nội (không nhà hàng xóm)",
      value: "Bối cảnh ngôi biệt thự nằm trong 1 khu đô thị cao cấp ở Hà Nội Việt Nam với 2 bên hông là khu đất trống với thảm cỏ xanh trồng cây nhiệt đới gọn gàng, phía trước là vỉa hè và đường giao thông sạch sẽ, có 1 người Việt Nam mặc đồ trắng đi nhanh qua trên vỉa hè tạo hiệu ứng blur nhẹ, (không có nhà hàng xóm)."
    },
    {
      label: "Nhà phố Hội An (đất trống 2 bên)",
      value: "Ngôi nhà nằm trên đường phố ở Hội An với 2 bên là khu đất trống trồng cây xanh nhiệt đới gọn gàng (chuối, xoài, cây bụi), phía trước là con đường nhựa sạch sẽ, phía trước có 1 người đàn ông đi qua, người đàn ông bị hiệu ứng nhòe do di chuyển nhanh"
    },
    {
      label: "Biệt thự KĐT Hà Nội (có nhà hàng xóm)",
      value: "Ngôi biệt thự nằm trong 1 khu đô thị cao cấp ở Hà Nội Việt Nam với 2 bên là nhà hàng xóm, phía trước là vỉa hè và đường giao thông sạch sẽ, có 1 người Việt Nam mặc đồ trắng đi nhanh qua trên vỉa hè tạo hiệu ứng blur nhẹ"
    }
  ];

  const ANH_SANG_LIST = [
    {
      label: "Ban ngày trời trong xanh",
      value: "Ánh sáng ban ngày tự nhiên, trời trong xanh"
    },
    {
      label: "Ban đêm ánh trăng + đèn",
      value: "Ánh sáng ban đêm, ánh trăng chiếu sáng toàn cảnh, nhấn mạnh đèn nội thất và ngoại thất"
    },
    {
      label: "Sương mù sáng sớm",
      value: "Sương mù dày đặc vào sáng sớm tạo cảm giác huyền ảo"
    },
    {
      label: "Vừa mưa xong, mây nhẹ",
      value: "Trời vừa mưa xong đường hơi ướt, bầu trời mây nhẹ"
    },
    {
      label: "Nắng vàng 16h30",
      value: "Ánh nắng vàng lúc 16h30 tạo bóng đổ sắc nét, làm nổi bật chất liệu đá và gỗ, không gian sang trọng và tĩnh lặng"
    },
    {
      label: "Trời âm u overcast",
      value: "Trời âm u nhiều mây, ánh sáng trắng overcast không có nắng, bóng đổ nhẹ"
    },
    {
      label: "Hoàng hôn cam + đèn vàng",
      value: "Trời hoàng hôn, bầu trời chuyển dần từ xanh sang cam nhạt, ánh nắng chiều tà ấm áp chiếu qua tán cây tạo bóng đổ lên mặt đường và công trình, bên trong công trình bật sáng đèn nội thất tầng 1 ấm áp dịu nhẹ"
    },
    {
      label: "Blue hour + đèn vàng ấm",
      value: "Ánh sáng & mood: chạng vạng xanh (blue hour) sau hoàng hôn, bầu trời xanh đậm mịn, ánh sáng môi trường dịu, tương phản vừa; bên trong nhà phát ánh đèn vàng ấm dịu nhẹ ở tầng 1 tạo cảm giác ấm áp đối lập với trời xanh, bóng đổ mềm, không gắt"
    }
  ];

  // Ánh sáng riêng cho tab Nội thất
  const ANH_SANG_NOI_THAT_LIST = [
    {
      label: "Studio đều, không bóng gắt",
      value: "Ánh sáng studio với nguồn sáng đều từ nhiều hướng, không bóng gắt, độ sáng cân bằng, làm nổi bật toàn bộ không gian và vật liệu, màu sắc trung thực, cảm giác sạch sẽ, chuyên nghiệp, phù hợp ảnh thương mại nội thất"
    },
    {
      label: "Tự nhiên xuyên tán cây",
      value: "Ánh sáng tự nhiên xuyên qua tán cây tạo pattern bóng đổ trên sàn và tường, ánh sáng nhấp nhô tự nhiên, kết hợp màu xanh của cây, không gian mang cảm giác thư giãn, gần gũi thiên nhiên, resort vibe"
    },
    {
      label: "Golden hour cinematic",
      value: "Ánh sáng golden hour ấm áp chiếu xiên qua cửa kính lớn, tia nắng dài tạo bóng đổ mềm trên sàn, ánh sáng vàng cam nhẹ phản chiếu lên bề mặt vật liệu gỗ và đá, độ tương phản thấp, không gian mang cảm giác sang trọng, thư giãn, cinematic, ánh sáng volumetric nhẹ xuyên qua rèm mỏng"
    },
    {
      label: "Backlight silhouette nghệ thuật",
      value: "Ánh sáng ngược từ phía sau chiếu vào không gian qua cửa kính lớn, tạo hiệu ứng silhouette nhẹ, viền sáng quanh vật thể, ánh sáng lan tỏa tạo chiều sâu, không gian có lớp layer rõ ràng, cảm giác nghệ thuật và điện ảnh"
    },
    {
      label: "Lạnh + ấm tương phản hiện đại",
      value: "Ánh sáng chính mang tông xanh trắng lạnh (cool blue light) lan tỏa nhẹ trong không gian, kết hợp với hệ đèn nhân tạo ánh vàng ấm từ đèn hắt trần và đèn trang trí, tạo sự tương phản màu sắc giữa lạnh và ấm, ánh sáng phân lớp rõ ràng giữa foreground và background, bóng đổ mềm nhưng có chiều sâu, vật liệu như kính, kim loại và bề mặt bóng phản xạ ánh sáng nhẹ, không khí mang cảm giác hiện đại, cao cấp"
    }
  ];

  // Bối cảnh riêng cho tab Quy hoạch
  const BOI_CANH_QH_LIST = [
    {
      label: "Khu đô thị ven sông Việt Nam",
      value: "khu đô thị quy hoạch ven sông tại Việt Nam, có hệ thống giao thông trục chính rõ ràng, các block nhà phố và biệt thự xen kẽ công viên cây xanh, bến du thuyền nhỏ ven sông"
    },
    {
      label: "Khu đô thị ven biển nghỉ dưỡng",
      value: "khu đô thị nghỉ dưỡng ven biển tại Việt Nam, có resort, biệt thự biển, hồ bơi vô cực, đường ven biển và bãi cát trắng, cây dừa và thảm cỏ xanh nhiệt đới"
    },
    {
      label: "Khu đô thị sinh thái có hồ điều hòa",
      value: "khu đô thị sinh thái xanh, trung tâm là hồ điều hòa lớn, xung quanh là công viên cây xanh, các block nhà thấp tầng và cao tầng xen kẽ, hệ thống đường nội khu uốn lượn theo địa hình"
    },
    {
      label: "Khu đô thị mới ngoại ô Hà Nội",
      value: "khu đô thị mới quy hoạch hiện đại ở ngoại ô Hà Nội, gồm chung cư cao tầng, nhà phố thương mại shophouse, công viên trung tâm, trường học và trung tâm thương mại"
    },
    {
      label: "Khu đô thị đồi núi Đà Lạt",
      value: "khu đô thị nghỉ dưỡng quy hoạch theo địa hình đồi núi tại Đà Lạt, biệt thự và villa xen kẽ rừng thông, đường nội khu uốn lượn theo sườn đồi, sương mù nhẹ buổi sáng"
    },
    {
      label: "Khu phức hợp trung tâm thành phố",
      value: "khu phức hợp đa chức năng tại trung tâm thành phố lớn, gồm tòa văn phòng cao tầng, trung tâm thương mại, khách sạn 5 sao, quảng trường công cộng và hệ thống giao thông kết nối metro"
    },
    {
      label: "Làng đô thị truyền thống Việt Nam",
      value: "khu đô thị mang phong cách truyền thống Việt Nam, kiến trúc nhà mái ngói đỏ, sân chung trồng cây xanh, ao cá, đình làng cách điệu, đường lát gạch"
    }
  ];

  // Ánh sáng riêng cho tab Quy hoạch
  const ANH_SANG_QH_LIST = [
    {
      label: "Ban ngày trời quang đãng",
      value: "ánh sáng ban ngày trời quang đãng, mặt trời ở vị trí cao, bóng đổ ngắn rõ nét, màu sắc trung thực, toàn cảnh khu quy hoạch hiện rõ chi tiết"
    },
    {
      label: "Sáng sớm sương nhẹ",
      value: "ánh sáng sáng sớm với sương mù nhẹ phủ trên mặt đất, ánh nắng vàng dịu hắt ngang, không khí trong lành, công trình và cây xanh phủ một lớp ánh sáng mềm"
    },
    {
      label: "Hoàng hôn vàng cam",
      value: "ánh sáng hoàng hôn vàng cam phủ toàn cảnh khu đô thị, bóng đổ dài tạo chiều sâu cho mặt bằng, các tòa nhà phản chiếu ánh nắng cuối ngày, không khí ấm áp lãng mạn"
    },
    {
      label: "Blue hour + đèn đô thị",
      value: "blue hour sau hoàng hôn, bầu trời xanh đậm, hệ thống đèn đường, đèn công trình và đèn trang trí công viên đồng loạt thắp sáng, tạo bức tranh đô thị sống động"
    },
    {
      label: "Ban đêm thắp sáng toàn khu",
      value: "khu đô thị về đêm, đèn đường, đèn các tòa nhà, đèn trang trí cảnh quan đồng loạt phát sáng, hệ thống chiếu sáng quy hoạch khoa học, không khí nhộn nhịp"
    },
    {
      label: "Trời âm u ánh sáng đều",
      value: "trời âm u nhiều mây, ánh sáng overcast trắng dịu phủ đều toàn khu, không có bóng đổ gắt, phù hợp ảnh diễn họa kỹ thuật quy hoạch"
    }
  ];

  // Góc camera riêng cho tab Quy hoạch
  const GOC_CAMERA_QH_LIST = [
    {
      label: "Top-down 2D (mặt bằng)",
      value: "góc nhìn vuông góc từ trên xuống top-down view giống mặt bằng kiến trúc 2D, thấy rõ phân khu chức năng, hệ thống đường giao thông, mảng xanh và các block công trình"
    },
    {
      label: "Bird-eye 45° toàn cảnh",
      value: "góc nhìn bird-eye 45 độ toàn cảnh khu quy hoạch, thấy được bố cục tổng thể, công trình, đường giao thông và cảnh quan xung quanh"
    },
    {
      label: "Aerial drone cao",
      value: "góc nhìn aerial drone shot từ rất cao, lấy trọn toàn bộ khu đô thị và bối cảnh xung quanh, chi tiết kiến trúc rõ nét"
    },
    {
      label: "Phối cảnh mắt chim 30°",
      value: "phối cảnh góc nhìn mắt chim 30 độ, thấy rõ mặt đứng các tòa nhà kết hợp với mặt bằng tổng thể"
    },
    {
      label: "Toàn cảnh ngang tầm cao",
      value: "góc nhìn toàn cảnh panorama ngang tầm cao, thấy được skyline khu đô thị và các công trình điểm nhấn"
    },
    {
      label: "Phối cảnh đi bộ ngang tầm mắt",
      value: "phối cảnh ngang tầm mắt người đi bộ trong khu đô thị, thấy chi tiết vỉa hè, cây xanh, mặt tiền các shophouse và không gian công cộng"
    }
  ];

  // Góc camera - Kiến trúc
  const KIEN_TRUC_GC_LIST = [
    {
      label: "Chính diện mặt tiền đối xứng",
      value: "Góc chụp chính diện mặt tiền công trình, góc nhìn thẳng, đối xứng, lấy trọn vẹn mặt tiền vào khung hình"
    },
    {
      label: "Low-angle hùng vĩ",
      value: "Góc thấp từ dưới nhìn lên (low-angle shot), tạo cảm giác công trình cao lớn, hùng vĩ, các đường thẳng đứng nghiêng nhẹ tạo chiều sâu"
    },
    {
      label: "3/4 từ bên trái",
      value: "Góc nhìn 3/4 từ bên trái, thấy đầy đủ chi tiết mặt bên trái, giữ nguyên bối cảnh đường phố Việt Nam, nhà hàng xóm và bầu trời xanh"
    },
    {
      label: "3/4 từ bên phải",
      value: "Góc nhìn 3/4 từ bên phải, thấy đầy đủ chi tiết mặt bên phải, giữ nguyên bối cảnh đường phố Việt Nam, nhà hàng xóm và bầu trời xanh"
    },
    {
      label: "Toàn cảnh trên cao (high-angle)",
      value: "Chụp từ toàn cảnh trên cao xuống (high-angle shot), thấy được bố cục tổng thể công trình và sân vườn xung quanh"
    },
    {
      label: "Cận cảnh khung trong khung",
      value: "Góc chụp cận cảnh nghệ thuật tập trung vào 1 chi tiết kiến trúc nổi bật, có tiền cảnh là tán cây tạo bố cục khung trong khung"
    },
    {
      label: "Cận cảnh vật liệu + hoa nắng",
      value: "Góc chụp cận cảnh nghệ thuật tập trung vào bề mặt vật liệu nổi bật của công trình, ánh nắng chiếu xiên làm nổi bật chi tiết bề mặt vật liệu và hoa nắng"
    }
  ];

  // Góc camera - Nội thất
  const NOI_THAT_GC_LIST = [
    {
      label: "Wide shot toàn cảnh phòng",
      value: "Góc wide shot toàn cảnh phòng, lens 24-28mm, đặt camera ở góc phòng đối diện lấy trọn không gian, giữ đường dọc thẳng đứng (vertical lines straight), bố cục cân đối"
    },
    {
      label: "Chính diện qua trục đối xứng",
      value: "Góc chụp chính diện qua trục đối xứng phòng, đứng giữa lấy trọn 2 bên cân đối, làm nổi bật điểm nhấn trung tâm như giường, tủ TV hoặc bàn ăn"
    },
    {
      label: "Góc 45° từ cửa nhìn vào",
      value: "Góc nhìn 45 độ chéo từ cửa ra vào nhìn vào trong phòng, thấy được chiều sâu không gian, tiền cảnh là cửa hoặc khung cửa, hậu cảnh là cửa sổ lấy sáng"
    },
    {
      label: "Eye-level khi ngồi (1.2m)",
      value: "Góc máy ngang tầm mắt khi ngồi (1.2m), mô phỏng góc nhìn người sử dụng đang thư giãn trên ghế sofa hoặc giường, không gian gần gũi và chân thực"
    },
    {
      label: "Cận cảnh chi tiết vật liệu",
      value: "Góc chụp cận cảnh chi tiết vật liệu cao cấp như vân gỗ, vân đá marble, vân vải lanh, ánh sáng tự nhiên hắt nhẹ làm nổi bật texture và độ tinh xảo"
    },
    {
      label: "Qua khung cửa (frame in frame)",
      value: "Góc chụp qua khung cửa hoặc vách ngăn nhìn vào không gian bên trong, tạo bố cục khung trong khung (frame in frame), tiền cảnh out nét nhẹ, hậu cảnh là không gian chính rõ nét"
    },
    {
      label: "Hướng cửa sổ ngược sáng",
      value: "Góc chụp hướng về cửa sổ lớn lấy sáng tự nhiên, ánh sáng ngược tạo silhouette nhẹ cho đồ nội thất tiền cảnh, viền sáng quanh các vật thể, không gian có chiều sâu cinematic"
    },
    {
      label: "Top-down chi tiết bàn",
      value: "Góc nhìn top-down vuông góc từ trên xuống, lấy chi tiết bố cục bàn ăn, bàn trà hoặc khu vực làm việc, thấy rõ các vật trang trí và texture mặt bàn"
    }
  ];

  const OPTIONS = {
    "Ngoại thất": {
      congTrinh: ["Nhà phố", "Biệt thự", "Chung cư", "Văn phòng", "Khách sạn", "Resort", "Nhà hàng", "Cafe", "Showroom", "Trung tâm thương mại"],
      phongCach: ["Hiện đại", "Tân cổ điển", "Cổ điển", "Indochine", "Minimalist", "Industrial", "Scandinavian", "Japandi", "Mediterranean", "Luxury"],
      boiCanh: BOI_CANH_LIST,
      anhSang: ANH_SANG_LIST
    },
    "Nội thất": {
      congTrinh: ["Phòng khách", "Phòng ngủ", "Phòng bếp", "Phòng tắm", "Phòng làm việc", "Phòng trẻ em", "Sảnh", "Phòng ăn", "Tầng hầm"],
      phongCach: ["Hiện đại", "Tân cổ điển", "Indochine", "Minimalist", "Industrial", "Scandinavian", "Japandi", "Bohemian", "Luxury", "Wabi-sabi"],
      anhSang: ANH_SANG_NOI_THAT_LIST
      // Không có boiCanh - tab Nội thất bỏ Bối cảnh
    },
    "Quy hoạch": {
      congTrinh: ["Khu đô thị", "Khu công nghiệp", "Khu dân cư", "Khu nghỉ dưỡng", "Trung tâm thành phố", "Khu phức hợp", "Khu sinh thái"],
      phongCach: ["Hiện đại", "Sinh thái", "Bền vững", "Thông minh", "Truyền thống", "Châu Âu", "Á Đông"],
      boiCanh: BOI_CANH_QH_LIST,
      anhSang: ANH_SANG_QH_LIST,
      gocCamera: GOC_CAMERA_QH_LIST
    },
    "Góc camera": {
      // Tab Góc camera có 2 dropdown riêng: Kiến trúc và Nội thất
      kienTruc: KIEN_TRUC_GC_LIST,
      noiThatGc: NOI_THAT_GC_LIST
    },
    "Chỉnh sửa": {
      // Tab Chỉnh sửa: ảnh tải lên với chức năng vẽ vùng đỏ + prompt + mẫu lời nhắc
      // Không có select option nào khác
    }
  };

  // Mẫu lời nhắc riêng cho từng tab
  const PROMPT_TEMPLATES = {
    "Ngoại thất": [
      {
        label: "Biệt thự hiện đại 3 tầng (KĐT HN)",
        value: "Ảnh chụp kiến trúc thực tế biệt thự hiện đại 3 tầng. Hình khối tối giản, mái bằng đua rộng ốp trần gỗ sang trọng. Tầng trệt sử dụng đá ốp xám nhám kết hợp cổng gỗ nan ngang màu nâu trầm. Tầng hai đặc trưng bởi mảng tường trắng phẳng phối cùng hệ lam gỗ ngang lớn che nắng. Tầng ba vách kính kịch trần khung nhôm đen. Bối cảnh ngôi biệt thự nằm trong 1 khu đô thị cao cấp ở Hà Nội Việt Nam với 2 bên hông là khu đất trống với thảm cỏ xanh trồng cây nhiệt đới gọn gàng, phía trước là vỉa hè và đường giao thông sạch sẽ, có 1 người Việt Nam mặc đồ trắng đi nhanh qua trên vỉa hè tạo hiệu ứng blur nhẹ, (không có nhà hàng xóm). Trời âm u nhiều mây, ánh sáng trắng overcast không có nắng, bóng đổ nhẹ. Góc máy Wide Shot chính diện, ngang tầm"
      },
      {
        label: "Nhà phố hiện đại điêu khắc (mái ngói cam)",
        value: "Ảnh chụp kiến trúc thực tế của nhà phố hiện đại với hình khối kiến trúc điêu khắc táo bạo. Công trình gồm các khối vát chéo mạnh mẽ, tường sơn trắng mịn kết hợp mái dốc lợp mái ngói cam. Khối đế tầng trệt sơn hiệu ứng màu xám trung tính, hệ cửa kính lớn khung nhôm đen, lan can kính và trồng 1 số cây nhiệt đới và cây rủ nhẹ nhàng trên ban công. Bối cảnh ngã ba khu phố cao cấp yên tĩnh tại Việt Nam, vỉa hè lát đá granite tối màu, điểm xuyết cây bàng Đài Loan và bụi cây nhiệt đới xanh mướt, không dây điện. Ánh sáng nắng sớm lúc 10h sáng trong trẻo, tạo bóng đổ hình học sắc nét lên bề mặt tường, làm nổi bật sự tương phản vật liệu, bầu trời xanh không có mây, bức ảnh có chiều sâu. Camera tiêu cự 24mm, khẩu độ f/8 cho độ chi tiết cực cao và cảm giác vững chãi"
      },
      {
        label: "Biệt thự Tân cổ điển kiểu Pháp",
        value: "Ảnh chụp thực tế biệt thự Tân cổ điển kiểu Pháp. Mặt tiền trắng sứ với hệ phào chỉ, hoa văn đắp nổi tinh xảo. Mái Mansard lợp ngói xanh đen sang trọng, cửa sổ tròn họa tiết Baroque độc đáo. Cửa chính gỗ tự nhiên chạm khắc cầu kỳ, lan can sắt mỹ thuật uốn lượn đen và vàng. Bậc tam cấp đá marble trắng, chân tường ốp đá xám thô mộc. Bối cảnh sân vườn biệt thự tại Việt Nam xanh mát, sân lát đá tự nhiên sạch sẽ, xung quanh trồng cây bụi thấp và cây lá rộng nhiệt đới xanh mướt. Ánh sáng nắng sớm lúc 9h sáng trong trẻo, tạo độ tương phản rõ nét giữa mảng tường trắng và mái đen, làm nổi bật hình khối. Góc nhìn chính diện, tiêu cự 24mm, f/8, ISO 100. Giữ nguyên chi tiết gốc ảnh tải lên"
      }
    ],
    "Nội thất": [
      {
        label: "Phòng khách hiện đại vách nan gỗ sồi",
        value: "Ảnh chụp thực tế view nhìn chính diện phòng khách hiện đại. Điểm nhấn vách ngăn nan gỗ sồi ghi trắng kết hợp tấm Acrylic trắng mờ và hộc tủ gỗ vân sâu, bên cạnh là tủ gỗ sồi ghi trắng. Sàn gỗ óc chó nâu đậm vân tự nhiên. Kệ TV màu trắng bo cong, sau kệ TV là hệ tường ốp gỗ màu kem có hệ lam dọc và mặt phẳng, bàn trà đá marble, bàn bếp mặt bàn bằng gỗ, chân bằng kim loại mạ vàng inox có họa tiết chấm nhẹ, cửa sổ kính view nhìn ra thành phố. Ánh sáng ban ngày dịu nhẹ chiếu qua cửa sổ, bên ngoài trời overcast, ánh đèn trần kết hợp đèn tự nhiên ấm áp. Góc máy Wide Shot 28mm, góc nhìn trực diện xuyên qua vách ngăn. Ảnh 8K, phong cách nhiếp ảnh kiến trúc, siêu thực"
      },
      {
        label: "Phòng ngủ Modern Oriental",
        value: "Ảnh chụp thực tế phòng ngủ Modern Oriental. Tủ áo sơn mờ màu kem, tay nắm đồng. Vách nan gỗ dọc gỗ nâu sồi sáng hơi vàng, gương tròn viền đồng sang trọng. Ga giường vải lanh, mền len dệt thô hiển thị rõ texture sợi vải. Sàn gỗ nâu sồi sáng hơi vàng lát xương cá. Tường sơn màu kem, trần hiện đại, rèm xuyên sáng, đồ nội thất gỗ nâu sồi sáng hơi vàng. Ánh sáng trắng từ bên ngoài chiếu vào sáng bừng không gian, không có ánh sáng nhân tạo, trời không có nắng, đèn tab đầu giường vàng nhấn nhẹ"
      }
    ],
    "Quy hoạch": [
      { label: "Phối cảnh tổng thể", value: "phối cảnh quy hoạch tổng thể, bird-eye view, render chi tiết toàn khu, photorealistic" },
      { label: "Mặt bằng quy hoạch", value: "mặt bằng tổng thể quy hoạch top-down view, thể hiện rõ phân khu chức năng, đường giao thông, cây xanh" },
      { label: "Phối cảnh từ trên cao 45°", value: "phối cảnh aerial view 45 độ, thấy rõ bố cục khu đô thị, công trình và mảng xanh" },
      { label: "Concept đô thị bền vững", value: "khu đô thị xanh bền vững, nhiều cây xanh, hồ điều hòa, kiến trúc hiện đại hài hòa thiên nhiên" },
      { label: "Concept ban đêm thắp sáng", value: "khu đô thị ban đêm, hệ thống chiếu sáng đường phố và công trình, không khí sống động" }
    ],
    "Chỉnh sửa": [
      { label: "Cây xanh nhiệt đới", value: "cây xanh nhiệt đới (chuối, cau, dừa, cây bụi) trồng gọn gàng, lá xanh mướt tự nhiên" },
      { label: "Người đi bộ blur nhẹ", value: "1 người Việt Nam mặc đồ trắng đi qua, có hiệu ứng motion blur nhẹ do di chuyển nhanh" },
      { label: "Cổng gỗ nan ngang", value: "cổng gỗ nan ngang màu nâu trầm, kết hợp đá ốp xám nhám" },
      { label: "Vỉa hè đá granite", value: "vỉa hè lát đá granite tối màu sạch sẽ, không dây điện" },
      { label: "Sân vườn cỏ xanh", value: "thảm cỏ xanh mướt tự nhiên, có cây bụi nhiệt đới gọn gàng" },
      { label: "Hồ nước cảnh quan", value: "hồ nước nhỏ với mặt nước phẳng phản chiếu, có lan can hoặc bậc đá tự nhiên" },
      { label: "Mái ngói đỏ truyền thống", value: "mái ngói đỏ truyền thống Việt Nam, ngói âm dương, thợ lợp tay nghề cao" },
      { label: "Mái bằng hiện đại đua rộng", value: "mái bằng hiện đại đua rộng, ốp trần gỗ sang trọng, viền kim loại đen" },
      { label: "Cửa kính khung nhôm đen", value: "vách cửa kính kịch trần khung nhôm đen, kính trong suốt phản chiếu nhẹ" },
      { label: "Đèn led trang trí ấm", value: "hệ đèn led trang trí ánh sáng vàng ấm áp, hắt tường và viền kiến trúc" },
      { label: "Sàn gỗ óc chó", value: "sàn gỗ óc chó nâu đậm vân tự nhiên, lát thẳng hoặc xương cá" },
      { label: "Vách nan gỗ sồi", value: "vách nan gỗ sồi sáng hoặc ghi trắng, sắp xếp đứng đều nhau" },
      { label: "Bàn trà đá marble", value: "bàn trà mặt đá marble trắng vân xám, chân kim loại mạ vàng" }
    ]
  };

  const RUN_COUNTS = ["x1", "x2", "x4", "x6", "x10"];


  // ==================== STATE ====================
  let state = {
    activeTab: "Ngoại thất",
    mainImage: null,
    refImage: null,
    prompt: "ảnh chụp thực tế",
    congTrinh: "", phongCach: "", boiCanh: "", anhSang: "", template: "", gocCamera: "", kienTruc: "", noiThatGc: "",
    runCount: "x4",
    collapsed: false
  };

  let basePrompt = "ảnh chụp thực tế";
  const slotValues = { congTrinh: "", phongCach: "", boiCanh: "", anhSang: "", template: "", gocCamera: "", kienTruc: "", noiThatGc: "" };

  // ==================== UTILS ====================
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function toast(msg, type) {
    document.querySelectorAll(".aic-toast").forEach(t => t.remove());
    const t = document.createElement("div");
    t.className = "aic-toast " + (type || "info");
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  async function dataUrlToFile(dataUrl, filename) {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = (blob.type.split("/")[1] || "png").replace("jpeg", "jpg");
    const name = filename || ("image_" + Date.now() + "." + ext);
    return new File([blob], name, { type: blob.type });
  }

  async function waitFor(fn, timeout = 5000, interval = 100) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try {
        const r = fn();
        if (r) return r;
      } catch {}
      await sleep(interval);
    }
    return null;
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") return false;
    return true;
  }

  function isInsideExtension(el) {
    return el && el.closest && el.closest("#aicomplex-root");
  }

  // ==================== UI BUILD ====================
  function buildUI() {
    const root = document.createElement("div");
    root.id = "aicomplex-root";
    root.innerHTML = `
      <div class="aic-mini-icon">AC</div>
      <div class="aic-header">
        <div class="aic-header-center">
          <div class="aic-logo">AICOMPLEX</div>
          <div class="aic-header-credit">Phát triển bởi AIAI Studio</div>
          <div class="aic-header-contact">Nhóm Zalo: <a href="https://zalo.me/g/nrlvvvxyjiyryjbpoq1f" target="_blank" class="aic-zalo-link">https://zalo.me/g/nrlvvvxyjiyryjbpoq1f</a></div>
        </div>
        <div class="aic-header-actions">
          <button class="aic-icon-btn aic-donate-btn" id="aic-donate" title="Ủng hộ dev ☕">💖</button>
          <button class="aic-icon-btn" id="aic-min" title="Thu nhỏ">−</button>
        </div>
      </div>
      <div class="aic-body">
        <div class="aic-tabs" id="aic-tabs"></div>
        <div class="aic-upload-row">
          <div class="aic-upload-block">
            <label>Ảnh tải lên <span class="aic-required">*</span></label>
            <div class="aic-upload-area" id="aic-upload-main">
              <div class="aic-upload-title">Ảnh chính</div>
              <div class="aic-upload-formats">PNG, JPG, WEBP</div>
            </div>
          </div>
          <div class="aic-upload-block">
            <label>Tham chiếu <span class="aic-optional">(tùy chọn)</span></label>
            <div class="aic-upload-area" id="aic-upload-ref">
              <div class="aic-upload-title">Style / Mood</div>
              <div class="aic-upload-formats">PNG, JPG, WEBP</div>
            </div>
          </div>
        </div>
        <div class="aic-prompt-section">
          <div class="aic-prompt-header">
            <span class="aic-label">Prompt</span>
            <span class="aic-auto-badge">Tự động cập nhật</span>
          </div>
          <textarea class="aic-prompt-input" id="aic-prompt" placeholder="ảnh chụp thực tế">ảnh chụp thực tế</textarea>
        </div>
        <div class="aic-selects-grid">
          <div class="aic-select-block"><label>Công trình</label><select class="aic-select" id="aic-congtrinh"></select></div>
          <div class="aic-select-block"><label>Phong cách</label><select class="aic-select" id="aic-phongcach"></select></div>
          <div class="aic-select-block"><label>Bối cảnh</label><select class="aic-select" id="aic-boicanh"></select></div>
          <div class="aic-select-block"><label>Ánh sáng</label><select class="aic-select" id="aic-anhsang"></select></div>
          <div class="aic-select-block full" id="aic-goccamera-block" style="display:none"><label>Góc camera</label><select class="aic-select" id="aic-goccamera"></select></div>
          <div class="aic-select-block full" id="aic-kientruc-block" style="display:none"><label>Kiến trúc</label><select class="aic-select" id="aic-kientruc"></select></div>
          <div class="aic-select-block full" id="aic-noithatgc-block" style="display:none"><label>Nội thất</label><select class="aic-select" id="aic-noithatgc"></select></div>
          <div class="aic-select-block full" id="aic-template-block"><label>Mẫu lời nhắc</label><select class="aic-select" id="aic-template"></select></div>
        </div>
        <div class="aic-config-box">
          <div class="aic-config-row">
            <div class="aic-select-block full"><label>Số lượt run</label><select class="aic-select" id="aic-runcount"></select></div>
          </div>
        </div>
        <button class="aic-action" id="aic-load" style="display:none">
          <div class="aic-action-num">1</div>
          <div class="aic-action-text">
            <div class="aic-action-title">Load Settings</div>
            <div class="aic-action-sub">Đưa ảnh + prompt + setting sang Flow</div>
          </div>
          <div class="aic-action-arrow">→</div>
        </button>
        <button class="aic-action primary" id="aic-run">
          <div class="aic-action-num">▶</div>
          <div class="aic-action-text">
            <div class="aic-action-title">Run AI</div>
            <div class="aic-action-sub">Tự động load + chạy theo số lượt đã chọn</div>
          </div>
          <div class="aic-action-arrow">▶</div>
        </button>
      </div>
    `;
    document.body.appendChild(root);
    return root;
  }

  function fillSelect(sel, items, current, placeholder) {
    sel.innerHTML = "";
    if (placeholder !== false) {
      const p = document.createElement("option");
      p.value = "";
      p.textContent = placeholder || "-- Chọn --";
      sel.appendChild(p);
    }
    items.forEach(it => {
      const o = document.createElement("option");
      if (typeof it === "object") { o.value = it.value; o.textContent = it.label; }
      else { o.value = it; o.textContent = it; }
      sel.appendChild(o);
    });
    if (current != null) sel.value = current;
  }

  // Helper: show/hide select block và reset slot value nếu ẩn
  function toggleSelectBlock(selId, items, slotKey, label, placeholder) {
    const block = $(`#${selId}`).closest(".aic-select-block");
    if (items) {
      block.style.display = "";
      // Đổi label nếu có
      if (label) {
        const lblEl = block.querySelector("label");
        if (lblEl) lblEl.textContent = label;
      }
      fillSelect($(`#${selId}`), items, "", placeholder);
    } else {
      block.style.display = "none";
      $(`#${selId}`).value = "";
      slotValues[slotKey] = "";
      state[slotKey] = "";
    }
  }

  function refreshOptionsForTab(tabName) {
    const opt = OPTIONS[tabName];
    if (!opt) return;

    // Công trình: ẩn nếu tab không có. Đổi label thành "Phòng" cho Nội thất
    const labelCongTrinh = (tabName === "Nội thất") ? "Phòng" : "Công trình";
    toggleSelectBlock("aic-congtrinh", opt.congTrinh, "congTrinh",
      labelCongTrinh, `-- Chọn ${labelCongTrinh.toLowerCase()} --`);

    // Phong cách: ẩn nếu tab không có
    toggleSelectBlock("aic-phongcach", opt.phongCach, "phongCach",
      "Phong cách", "-- Chọn phong cách --");

    // Bối cảnh: ẩn nếu tab không có
    toggleSelectBlock("aic-boicanh", opt.boiCanh, "boiCanh",
      "Bối cảnh", "-- Chọn bối cảnh --");

    // Ánh sáng: ẩn nếu tab không có
    toggleSelectBlock("aic-anhsang", opt.anhSang, "anhSang",
      "Ánh sáng", "-- Chọn ánh sáng --");

    // Góc camera: chỉ hiện khi tab có gocCamera (Quy hoạch)
    const gcBlock = $("#aic-goccamera-block");
    if (opt.gocCamera) {
      gcBlock.style.display = "";
      fillSelect($("#aic-goccamera"), opt.gocCamera, "", "-- Chọn góc camera --");
    } else {
      gcBlock.style.display = "none";
      $("#aic-goccamera").value = "";
      slotValues.gocCamera = "";
      state.gocCamera = "";
    }

    // Kiến trúc (chỉ tab Góc camera)
    const ktBlock = $("#aic-kientruc-block");
    if (opt.kienTruc) {
      ktBlock.style.display = "";
      fillSelect($("#aic-kientruc"), opt.kienTruc, "", "-- Chọn góc kiến trúc --");
    } else {
      ktBlock.style.display = "none";
      $("#aic-kientruc").value = "";
      slotValues.kienTruc = "";
      state.kienTruc = "";
    }

    // Nội thất (chỉ tab Góc camera)
    const ntgBlock = $("#aic-noithatgc-block");
    if (opt.noiThatGc) {
      ntgBlock.style.display = "";
      fillSelect($("#aic-noithatgc"), opt.noiThatGc, "", "-- Chọn góc nội thất --");
    } else {
      ntgBlock.style.display = "none";
      $("#aic-noithatgc").value = "";
      slotValues.noiThatGc = "";
      state.noiThatGc = "";
    }

    // Mẫu lời nhắc: ẩn nếu tab không có (tab Góc camera bỏ Mẫu lời nhắc, có Kiến trúc/Nội thất thay thế)
    const templates = PROMPT_TEMPLATES[tabName];
    const tplBlock = $("#aic-template-block");
    if (templates && templates.length > 0) {
      tplBlock.style.display = "";
      fillSelect($("#aic-template"), templates, "", "-- Chọn mẫu lời nhắc --");
    } else {
      tplBlock.style.display = "none";
      $("#aic-template").value = "";
      slotValues.template = "";
      state.template = "";
    }
  }

  function buildTabs() {
    const wrap = $("#aic-tabs");
    wrap.innerHTML = "";
    Object.keys(OPTIONS).forEach(name => {
      const b = document.createElement("button");
      b.className = "aic-tab" + (name === state.activeTab ? " active" : "");
      b.textContent = name;
      b.addEventListener("click", () => {
        state.activeTab = name;
        $$(".aic-tab").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        slotValues.congTrinh = slotValues.phongCach = slotValues.boiCanh = slotValues.anhSang = slotValues.template = slotValues.gocCamera = slotValues.kienTruc = slotValues.noiThatGc = "";
        state.congTrinh = state.phongCach = state.boiCanh = state.anhSang = state.template = state.gocCamera = state.kienTruc = state.noiThatGc = "";
        // Đổi prompt mặc định: tab "Chỉnh sửa" -> "chỉnh vùng bôi đỏ thành", các tab khác -> "ảnh chụp thực tế"
        if (name === "Chỉnh sửa") {
          basePrompt = "chỉnh vùng bôi đỏ thành";
        } else {
          basePrompt = "ảnh chụp thực tế";
        }
        refreshOptionsForTab(name);
        rebuildPrompt();
        // Render lại preview ảnh để toggle nút Edit theo tab
        renderUploadPreview($("#aic-upload-main"), "main");
        renderUploadPreview($("#aic-upload-ref"), "ref");
      });
      wrap.appendChild(b);
    });
  }

  function rebuildPrompt() {
    const parts = [];
    if (basePrompt.trim()) parts.push(basePrompt.trim());
    ["template", "congTrinh", "phongCach", "boiCanh", "anhSang", "gocCamera", "kienTruc", "noiThatGc"].forEach(k => {
      if (slotValues[k]) parts.push(slotValues[k]);
    });
    state.prompt = parts.join(", ");
    const ta = $("#aic-prompt");
    if (ta && document.activeElement !== ta) ta.value = state.prompt;
  }

  // ==================== UPLOAD HANDLERS (extension) ====================
  function attachUpload(area, slotName) {
    const pickFile = () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/png,image/jpeg,image/jpg,image/webp";
      input.onchange = async () => {
        const f = input.files[0];
        if (!f) return;
        const dataUrl = await fileToDataURL(f);
        if (slotName === "main") state.mainImage = { dataUrl, name: f.name, type: f.type };
        else state.refImage = { dataUrl, name: f.name, type: f.type };
        renderUploadPreview(area, slotName);
      };
      input.click();
    };
    area.addEventListener("click", e => {
      if (e.target.classList.contains("aic-upload-clear")) return;
      pickFile();
    });
    area.addEventListener("dragover", e => { e.preventDefault(); area.style.borderColor = "#ff5722"; });
    area.addEventListener("dragleave", () => { area.style.borderColor = ""; });
    area.addEventListener("drop", async e => {
      e.preventDefault();
      area.style.borderColor = "";
      const f = e.dataTransfer.files[0];
      if (!f || !f.type.startsWith("image/")) return;
      const dataUrl = await fileToDataURL(f);
      if (slotName === "main") state.mainImage = { dataUrl, name: f.name, type: f.type };
      else state.refImage = { dataUrl, name: f.name, type: f.type };
      renderUploadPreview(area, slotName);
    });
  }

  function renderUploadPreview(area, slotName) {
    const img = slotName === "main" ? state.mainImage : state.refImage;
    if (!img) {
      area.classList.remove("has-image");
      area.innerHTML = slotName === "main"
        ? `<div class="aic-upload-title">Ảnh chính</div><div class="aic-upload-formats">PNG, JPG, WEBP</div>`
        : `<div class="aic-upload-title">Style / Mood</div><div class="aic-upload-formats">PNG, JPG, WEBP</div>`;
      return;
    }
    area.classList.add("has-image");

    // Nút Edit chỉ hiện khi tab hiện tại là "Chỉnh sửa"
    const editBtnHtml = (state.activeTab === "Chỉnh sửa")
      ? `<button class="aic-upload-edit" title="Vẽ vùng đỏ">✏️</button>`
      : "";

    area.innerHTML = `
      <img class="aic-upload-preview" src="${img.dataUrl}" alt="">
      ${editBtnHtml}
      <button class="aic-upload-clear" title="Xóa">×</button>
    `;

    area.querySelector(".aic-upload-clear").addEventListener("click", e => {
      e.stopPropagation();
      if (slotName === "main") state.mainImage = null; else state.refImage = null;
      renderUploadPreview(area, slotName);
    });

    const editBtn = area.querySelector(".aic-upload-edit");
    if (editBtn) {
      editBtn.addEventListener("click", e => {
        e.stopPropagation();
        openImageEditor(slotName);
      });
    }
  }

  // ==================== DONATE MODAL ====================
  function openDonateModal() {
    // Tránh mở 2 lần
    if (document.getElementById("aic-donate-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "aic-donate-overlay";
    // Convert Google Drive view link → direct image link
    // File ID: 1XTiszDN6RbhWwj5U2FfBlkFULjtef4BS
    const fileId = "1XTiszDN6RbhWwj5U2FfBlkFULjtef4BS";
    const qrUrls = [
      `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
      `https://lh3.googleusercontent.com/d/${fileId}=w800`,
      `https://drive.google.com/uc?export=view&id=${fileId}`
    ];
    overlay.innerHTML = `
      <div class="aic-donate-modal">
        <div class="aic-donate-header">
          <div class="aic-donate-title">💖 Ủng hộ AIAI Studio</div>
          <button class="aic-donate-close" title="Đóng">×</button>
        </div>
        <div class="aic-donate-body">
          <p class="aic-donate-thank">Cảm ơn bạn đã ủng hộ! Quét QR bên dưới để chuyển khoản:</p>
          <div class="aic-donate-qr-wrap">
            <img class="aic-donate-qr" src="${qrUrls[0]}" alt="QR donate" data-fallback-idx="0">
          </div>
          <a href="https://drive.google.com/file/d/${fileId}/view" target="_blank" class="aic-donate-link">Mở QR trên Google Drive</a>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    // Fallback: nếu ảnh load lỗi, thử URL kế tiếp
    const qrImg = overlay.querySelector(".aic-donate-qr");
    qrImg.addEventListener("error", () => {
      let idx = parseInt(qrImg.dataset.fallbackIdx, 10);
      idx++;
      if (idx < qrUrls.length) {
        qrImg.dataset.fallbackIdx = idx;
        qrImg.src = qrUrls[idx];
      }
    });

    function closeModal() { overlay.remove(); }
    overlay.querySelector(".aic-donate-close").addEventListener("click", closeModal);
    overlay.addEventListener("click", e => {
      if (e.target === overlay) closeModal();
    });
  }

  // ==================== IMAGE EDITOR (vẽ vùng đỏ) ====================
  function openImageEditor(slotName) {
    const imgObj = slotName === "main" ? state.mainImage : state.refImage;
    if (!imgObj) return;

    // Tạo modal overlay
    const overlay = document.createElement("div");
    overlay.id = "aic-editor-overlay";
    overlay.innerHTML = `
      <div class="aic-editor-modal">
        <div class="aic-editor-header">
          <div class="aic-editor-title">Vẽ vùng cần chỉnh sửa (màu đỏ)</div>
          <button class="aic-editor-close" title="Hủy">×</button>
        </div>
        <div class="aic-editor-toolbar">
          <div class="aic-tool-group">
            <span class="aic-tool-label">Công cụ:</span>
            <button class="aic-tool-btn active" data-tool="brush">✏️ Nét vẽ</button>
            <button class="aic-tool-btn" data-tool="rect">⬜ Hình vuông</button>
          </div>
          <div class="aic-tool-group">
            <span class="aic-tool-label">Độ dày:</span>
            <input type="range" id="aic-tool-size" min="5" max="80" value="25">
            <span id="aic-tool-size-val">25px</span>
          </div>
          <div class="aic-tool-group">
            <span class="aic-tool-label">Độ mờ:</span>
            <input type="range" id="aic-tool-opacity" min="20" max="100" value="60">
            <span id="aic-tool-opacity-val">60%</span>
          </div>
          <div class="aic-tool-group">
            <button class="aic-tool-action" id="aic-tool-undo">↶ Hoàn tác</button>
            <button class="aic-tool-action" id="aic-tool-clear">🗑 Xóa hết</button>
          </div>
        </div>
        <div class="aic-editor-canvas-wrap">
          <canvas id="aic-edit-canvas"></canvas>
        </div>
        <div class="aic-editor-footer">
          <button class="aic-editor-btn-cancel">Hủy</button>
          <button class="aic-editor-btn-done">✓ Hoàn thành</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const canvas = overlay.querySelector("#aic-edit-canvas");
    const ctx = canvas.getContext("2d");
    const wrap = overlay.querySelector(".aic-editor-canvas-wrap");

    // Load ảnh gốc vào canvas
    const baseImg = new Image();
    baseImg.crossOrigin = "anonymous";
    baseImg.onload = () => {
      // Scale ảnh để fit trong wrap (giữ aspect ratio)
      const wrapRect = wrap.getBoundingClientRect();
      const maxW = wrapRect.width - 20;
      const maxH = wrapRect.height - 20;
      let w = baseImg.naturalWidth;
      let h = baseImg.naturalHeight;
      const scale = Math.min(maxW / w, maxH / h, 1);
      w = w * scale;
      h = h * scale;
      canvas.width = baseImg.naturalWidth;   // canvas dùng size gốc
      canvas.height = baseImg.naturalHeight;
      canvas.style.width = w + "px";          // hiển thị scale
      canvas.style.height = h + "px";
      redraw();
    };
    baseImg.src = imgObj.dataUrl;

    // State editor
    let tool = "brush"; // 'brush' | 'rect'
    let brushSize = 25;
    let opacity = 0.6;
    let drawing = false;
    let strokes = []; // mỗi stroke: {tool, opacity, ...}
    let current = null;

    function redraw() {
      // Vẽ ảnh gốc
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height);
      // Vẽ tất cả các stroke đã lưu
      for (const s of strokes) drawStroke(s);
      // Vẽ stroke đang vẽ (preview)
      if (current) drawStroke(current);
    }

    function drawStroke(s) {
      ctx.save();
      ctx.globalAlpha = s.opacity;
      ctx.fillStyle = "#ff0000";
      ctx.strokeStyle = "#ff0000";
      if (s.tool === "brush") {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = s.size;
        ctx.beginPath();
        for (let i = 0; i < s.points.length; i++) {
          const p = s.points[i];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      } else if (s.tool === "rect") {
        const x = Math.min(s.start.x, s.end.x);
        const y = Math.min(s.start.y, s.end.y);
        const w = Math.abs(s.end.x - s.start.x);
        const h = Math.abs(s.end.y - s.start.y);
        ctx.fillRect(x, y, w, h);
      }
      ctx.restore();
    }

    // Convert mouse coord -> canvas coord (vì canvas có scale)
    function getPos(e) {
      const r = canvas.getBoundingClientRect();
      const sx = canvas.width / r.width;
      const sy = canvas.height / r.height;
      return {
        x: (e.clientX - r.left) * sx,
        y: (e.clientY - r.top) * sy
      };
    }

    canvas.addEventListener("mousedown", e => {
      drawing = true;
      const p = getPos(e);
      if (tool === "brush") {
        current = { tool: "brush", size: brushSize, opacity, points: [p] };
      } else {
        current = { tool: "rect", opacity, start: p, end: p };
      }
      redraw();
    });
    canvas.addEventListener("mousemove", e => {
      if (!drawing) return;
      const p = getPos(e);
      if (current.tool === "brush") current.points.push(p);
      else current.end = p;
      redraw();
    });
    function endDraw() {
      if (!drawing) return;
      drawing = false;
      if (current) {
        // Bỏ qua stroke quá nhỏ (click không kéo)
        if (current.tool === "brush" && current.points.length < 2) {
          current = null;
          redraw();
          return;
        }
        if (current.tool === "rect") {
          const w = Math.abs(current.end.x - current.start.x);
          const h = Math.abs(current.end.y - current.start.y);
          if (w < 5 || h < 5) { current = null; redraw(); return; }
        }
        strokes.push(current);
        current = null;
      }
      redraw();
    }
    canvas.addEventListener("mouseup", endDraw);
    canvas.addEventListener("mouseleave", endDraw);

    // Toolbar handlers
    overlay.querySelectorAll(".aic-tool-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        overlay.querySelectorAll(".aic-tool-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        tool = btn.dataset.tool;
      });
    });
    const sizeInput = overlay.querySelector("#aic-tool-size");
    const sizeVal = overlay.querySelector("#aic-tool-size-val");
    sizeInput.addEventListener("input", () => {
      brushSize = parseInt(sizeInput.value, 10);
      sizeVal.textContent = brushSize + "px";
    });
    const opInput = overlay.querySelector("#aic-tool-opacity");
    const opVal = overlay.querySelector("#aic-tool-opacity-val");
    opInput.addEventListener("input", () => {
      opacity = parseInt(opInput.value, 10) / 100;
      opVal.textContent = opInput.value + "%";
    });

    overlay.querySelector("#aic-tool-undo").addEventListener("click", () => {
      strokes.pop();
      redraw();
    });
    overlay.querySelector("#aic-tool-clear").addEventListener("click", () => {
      strokes = [];
      redraw();
    });

    // Đóng modal
    function closeModal() {
      overlay.remove();
    }
    overlay.querySelector(".aic-editor-close").addEventListener("click", closeModal);
    overlay.querySelector(".aic-editor-btn-cancel").addEventListener("click", closeModal);

    // Hoàn thành: export canvas → ghi đè vào ảnh trong state
    overlay.querySelector(".aic-editor-btn-done").addEventListener("click", () => {
      const newDataUrl = canvas.toDataURL("image/png");
      if (slotName === "main") {
        state.mainImage = { ...state.mainImage, dataUrl: newDataUrl };
      } else {
        state.refImage = { ...state.refImage, dataUrl: newDataUrl };
      }
      // Render lại preview với ảnh mới
      const area = slotName === "main" ? $("#aic-upload-main") : $("#aic-upload-ref");
      renderUploadPreview(area, slotName);
      closeModal();
      toast("✅ Đã lưu vùng đỏ vào ảnh", "success");
    });
  }


  // Tìm ô prompt của Flow (vùng khoanh đỏ trong ảnh 2)
  function findFlowPromptInput() {
    const candidates = [];
    $$("textarea").forEach(el => {
      if (isInsideExtension(el) || !isVisible(el)) return;
      const ph = (el.getAttribute("placeholder") || "").toLowerCase();
      const aria = (el.getAttribute("aria-label") || "").toLowerCase();
      let score = 0;
      if (ph.includes("muốn tạo") || ph.includes("want to create") || ph.includes("describe")) score += 100;
      if (aria.includes("prompt") || aria.includes("describe")) score += 50;
      const r = el.getBoundingClientRect();
      if (r.width > 300) score += 20;
      if (r.top > window.innerHeight * 0.5) score += 30;
      candidates.push({ el, score });
    });
    $$('[contenteditable="true"]').forEach(el => {
      if (isInsideExtension(el) || !isVisible(el)) return;
      const aria = (el.getAttribute("aria-label") || "").toLowerCase();
      let score = 10;
      if (aria.includes("prompt") || aria.includes("describe")) score += 50;
      const r = el.getBoundingClientRect();
      if (r.width > 300) score += 20;
      if (r.top > window.innerHeight * 0.5) score += 30;
      candidates.push({ el, score });
    });
    candidates.sort((a, b) => b.score - a.score);
    return candidates.length ? candidates[0].el : null;
  }

  // Tìm nút "+" thêm media bên trái ô prompt
  function findFlowAddMediaButton() {
    const promptEl = findFlowPromptInput();
    if (!promptEl) return null;
    let container = promptEl.closest("form");
    if (!container) {
      let p = promptEl.parentElement;
      for (let i = 0; i < 5 && p; i++) { container = p; p = p.parentElement; }
    }
    if (!container) return null;
    const buttons = $$('button, [role="button"]', container);
    for (const b of buttons) {
      if (isInsideExtension(b)) continue;
      const aria = (b.getAttribute("aria-label") || "").toLowerCase();
      const txt = (b.textContent || "").trim();
      if (aria.includes("upload") || aria.includes("add") || aria.includes("attach") ||
          aria.includes("media") || aria.includes("file") || aria.includes("image") ||
          aria.includes("thêm") || aria.includes("tải") || aria.includes("insert")) {
        return b;
      }
      if ((txt === "+" || txt === "") && b.querySelector("svg")) {
        const r = b.getBoundingClientRect();
        const pr = promptEl.getBoundingClientRect();
        if (r.left < pr.left + 80 && Math.abs(r.top - pr.top) < 100) return b;
      }
    }
    return null;
  }

  // Tìm input file ẩn bất kỳ trong trang Flow
  function findFlowFileInput() {
    const inputs = $$('input[type="file"]');
    for (const inp of inputs) {
      if (isInsideExtension(inp)) continue;
      const accept = (inp.getAttribute("accept") || "").toLowerCase();
      if (accept.includes("image") || accept === "" || accept === "*/*") return inp;
    }
    return null;
  }

  // Tìm ô setting "Nano Banana Pro x4" (vùng đỏ ảnh 3) - phải click vào đây để mở popup
  function findFlowSettingsButton() {
    // Cách 1: Tìm element clickable chứa "Nano Banana" + "x" (vd "x4", "x2"...)
    const allClickable = $$('button, [role="button"], [tabindex]');
    const matched = [];
    for (const b of allClickable) {
      if (isInsideExtension(b) || !isVisible(b)) continue;
      const t = (b.textContent || "").trim();
      if (/Nano Banana/i.test(t) && /x\d+/i.test(t)) {
        const r = b.getBoundingClientRect();
        // Element phải nhỏ gọn (không phải container lớn bao quanh)
        if (r.width > 80 && r.width < 400 && r.height < 80) {
          matched.push({ el: b, area: r.width * r.height });
        }
      }
    }
    if (matched.length) {
      // Lấy element nhỏ nhất (gần với button thực sự nhất)
      matched.sort((a, b) => a.area - b.area);
      return matched[0].el;
    }

    // Cách 2: Tìm theo text "Nano Banana" rồi tìm parent clickable
    const all = $$('*');
    for (const el of all) {
      if (isInsideExtension(el) || !isVisible(el)) continue;
      const direct = Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join("");
      if (/Nano Banana/i.test(direct)) {
        const clickable = el.closest('button, [role="button"], [tabindex]');
        if (clickable) {
          const r = clickable.getBoundingClientRect();
          if (r.width > 80 && r.width < 400) return clickable;
        }
      }
    }
    return null;
  }

  // Tìm nút mũi tên gen (nằm ở góc PHẢI DƯỚI ô prompt, ngay cạnh ô "Nano Banana Pro x4")
  function findFlowRunButton() {
    const promptEl = findFlowPromptInput();
    if (!promptEl) return null;
    const settingsBtn = findFlowSettingsButton();

    // Mốc tham chiếu: ô prompt và ô setting
    const promptRect = promptEl.getBoundingClientRect();
    const settingsRect = settingsBtn ? settingsBtn.getBoundingClientRect() : null;

    const candidates = [];
    $$('button, [role="button"]').forEach(b => {
      if (isInsideExtension(b) || !isVisible(b)) return;

      const r = b.getBoundingClientRect();

      // ĐIỀU KIỆN BẮT BUỘC: Phải là button NHỎ (icon button), tròn/vuông
      if (r.width > 70 || r.height > 70 || r.width < 24 || r.height < 24) return;

      // ĐIỀU KIỆN BẮT BUỘC: Phải nằm BÊN PHẢI ô prompt và GẦN nó
      // (cùng hàng với ô setting "Nano Banana Pro x4")
      if (r.left < promptRect.left + promptRect.width * 0.5) return;
      if (r.right > promptRect.right + 100) return;
      // Phải nằm trong khu vực thanh prompt (chiều dọc)
      if (r.top < promptRect.top - 20 || r.bottom > promptRect.bottom + 20) return;

      // ĐIỀU KIỆN BẮT BUỘC: Phải nằm BÊN PHẢI ô setting "Nano Banana"
      if (settingsRect && r.left < settingsRect.right - 10) return;

      // KHÔNG được nằm chồng lên vùng có ảnh đã paste (ảnh thường ở góc trái trên ô prompt)
      // Vùng ảnh thường ở 1/3 trái của ô prompt
      const promptLeftThird = promptRect.left + promptRect.width / 3;
      if (r.left < promptLeftThird) return;

      let score = 0;
      const aria = (b.getAttribute("aria-label") || "").toLowerCase();
      const title = (b.getAttribute("title") || "").toLowerCase();
      const txt = (b.textContent || "").trim();

      // Ưu tiên cao nếu aria-label có từ khóa submit/send/generate
      if (aria.includes("submit") || aria.includes("send") || aria.includes("generate") ||
          aria.includes("gửi") || aria.includes("tạo") || aria.includes("create") ||
          aria.includes("arrow") || aria.includes("run")) score += 100;
      if (title.includes("submit") || title.includes("send") || title.includes("generate")) score += 80;

      // Phải có icon SVG (mũi tên là icon)
      const svg = b.querySelector("svg");
      if (svg) score += 30;

      // Text rỗng hoặc rất ngắn (vì là nút icon)
      if (txt.length < 3) score += 20;

      // Nằm càng xa bên phải càng tốt (mũi tên ở rìa phải)
      if (settingsRect) {
        const distFromSettings = r.left - settingsRect.right;
        if (distFromSettings > 0 && distFromSettings < 50) score += 40;
      }

      candidates.push({ el: b, score, rect: r });
    });

    if (!candidates.length) return null;

    // Lấy nút có score cao nhất, nếu hòa thì lấy nút nằm xa bên phải nhất
    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.rect.left - a.rect.left;
    });

    return candidates[0].el;
  }

  // Click vào element có text khớp (trong popup)
  async function clickByText(text, options = {}) {
    const { exact = true, retry = 3, delay = 150 } = options;
    for (let attempt = 0; attempt < retry; attempt++) {
      const all = $$('button, [role="button"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="radio"], [role="tab"], li, span, div');
      for (const el of all) {
        if (isInsideExtension(el) || !isVisible(el)) continue;
        const t = (el.textContent || "").trim();
        const matched = exact ? (t === text) : t.includes(text);
        if (matched) {
          const clickable = el.closest('button, [role="button"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="radio"], [role="tab"]') || el;
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.width < 400) {
            clickable.click();
            await sleep(delay);
            return true;
          }
        }
      }
      await sleep(200);
    }
    return false;
  }

  // ==================== TYPE TEXT INTO FLOW (giả lập gõ phím từng ký tự) ====================
  async function typeIntoFlow(el, text) {
    if (!el) return false;
    el.focus();
    el.click();
    await sleep(150);

    const isInput = el.tagName === "TEXTAREA" || el.tagName === "INPUT";

    // 1. Clear nội dung cũ trước (chọn tất cả + xóa)
    if (isInput) {
      const proto = Object.getPrototypeOf(el);
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(el, "");
      el.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "deleteContentBackward" }));
    } else {
      // contenteditable - dùng selectAll + delete
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand("delete", false);
    }
    await sleep(100);

    // 2. Gõ TỪNG KÝ TỰ với đầy đủ event keydown -> keypress -> input -> keyup
    const proto = isInput ? Object.getPrototypeOf(el) : null;
    const setter = isInput ? Object.getOwnPropertyDescriptor(proto, "value").set : null;
    let currentValue = "";

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const code = ch.charCodeAt(0);

      // keydown
      el.dispatchEvent(new KeyboardEvent("keydown", {
        key: ch, code: "Key" + ch.toUpperCase(),
        keyCode: code, which: code,
        bubbles: true, cancelable: true
      }));

      // keypress (deprecated nhưng một số framework vẫn nghe)
      el.dispatchEvent(new KeyboardEvent("keypress", {
        key: ch, code: "Key" + ch.toUpperCase(),
        keyCode: code, which: code,
        bubbles: true, cancelable: true
      }));

      // beforeinput
      el.dispatchEvent(new InputEvent("beforeinput", {
        bubbles: true, cancelable: true,
        data: ch, inputType: "insertText"
      }));

      // Cập nhật giá trị
      currentValue += ch;
      if (isInput) {
        setter.call(el, currentValue);
      } else {
        // contenteditable: dùng execCommand insertText (giả lập gõ thực sự)
        const ok = document.execCommand("insertText", false, ch);
        if (!ok) {
          // Fallback: chèn text node thủ công
          const range = document.getSelection().getRangeAt(0);
          range.deleteContents();
          range.insertNode(document.createTextNode(ch));
          range.collapse(false);
        }
      }

      // input event
      el.dispatchEvent(new InputEvent("input", {
        bubbles: true, cancelable: false,
        data: ch, inputType: "insertText"
      }));

      // keyup
      el.dispatchEvent(new KeyboardEvent("keyup", {
        key: ch, code: "Key" + ch.toUpperCase(),
        keyCode: code, which: code,
        bubbles: true, cancelable: true
      }));

      // Delay giữa các ký tự để giả lập tốc độ gõ thật
      await sleep(15);
    }

    // 3. Trigger change cuối cùng
    el.dispatchEvent(new Event("change", { bubbles: true }));
    await sleep(200);
    return true;
  }

  // ==================== PASTE IMAGE VÀO Ô PROMPT CỦA FLOW ====================
  // Chỉ paste TRỰC TIẾP vào ô prompt - đó là cách duy nhất Flow nhận ảnh
  async function pasteImageIntoPrompt(imageObj, promptEl) {
    if (!imageObj || !promptEl) return false;

    const file = await dataUrlToFile(imageObj.dataUrl, imageObj.name);

    // Focus vào ô prompt
    promptEl.focus();
    promptEl.click();
    await sleep(200);

    // Tạo DataTransfer chứa file ảnh
    const dt = new DataTransfer();
    dt.items.add(file);

    // Dispatch paste event với clipboardData chứa file
    const pasteEvent = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
      clipboardData: dt
    });
    try {
      Object.defineProperty(pasteEvent, "clipboardData", { value: dt });
    } catch {}

    promptEl.dispatchEvent(pasteEvent);
    await sleep(500); // Chờ Flow bắt đầu xử lý

    return true;
  }

  async function sendImageToFlow(imageObj) {
    if (!imageObj) return false;
    const promptEl = findFlowPromptInput();
    if (!promptEl) {
      console.error("[AICOMPLEX] Không tìm thấy ô prompt Flow");
      return false;
    }
    return await pasteImageIntoPrompt(imageObj, promptEl);
  }

  // ==================== CONFIGURE FLOW SETTINGS ====================
  // Tìm popup setting đang mở (sau khi click ô "Nano Banana Pro x4")
  function findOpenSettingsPopup() {
    // Popup setting đặc trưng có: Image/Video tabs + tỷ lệ (16:9, 4:3...) + xN options + "Nano Banana"
    const candidates = $$('div, [role="dialog"], [role="menu"], [role="listbox"], [role="tabpanel"]');
    let best = null;
    let bestScore = 0;

    for (const el of candidates) {
      if (isInsideExtension(el) || !isVisible(el)) continue;
      const t = el.textContent || "";

      let score = 0;
      // Check các đặc trưng popup
      if (/16:9/.test(t)) score += 10;
      if (/4:3/.test(t)) score += 10;
      if (/1:1/.test(t)) score += 10;
      if (/3:4/.test(t)) score += 10;
      if (/9:16/.test(t)) score += 10;
      if (/\bx1\b/.test(t)) score += 10;
      if (/\bx2\b/.test(t)) score += 10;
      if (/\bx3\b/.test(t)) score += 10;
      if (/\bx4\b/.test(t)) score += 10;
      if (/Nano Banana/i.test(t)) score += 20;
      if (/Image/i.test(t) && /Video/i.test(t)) score += 15;
      if (/credit/i.test(t)) score += 10;

      if (score < 60) continue; // Phải khớp đủ nhiều đặc trưng

      const r = el.getBoundingClientRect();
      // Popup phải có kích thước hợp lý
      if (r.width < 200 || r.width > window.innerWidth * 0.8) continue;
      if (r.height < 200 || r.height > window.innerHeight * 0.8) continue;

      // Ưu tiên element NHỎ NHẤT (gần với popup thật, không phải container bao ngoài)
      const area = r.width * r.height;
      if (best === null || area < bestScore) {
        best = el;
        bestScore = area;
      }
    }
    return best;
  }

  // Click chọn 1 option BÊN TRONG popup setting (giới hạn scope)
  async function clickOptionInPopup(text, popup) {
    if (!popup) return false;
    const target = text.trim();

    // Lượt 1: Tìm element có text khớp CHÍNH XÁC (text node trực tiếp)
    const all = $$('button, [role="button"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="radio"], [role="tab"], div, span, p, label', popup);
    for (const el of all) {
      if (isInsideExtension(el) || !isVisible(el)) continue;
      // Lấy text trực tiếp của element (chỉ text nodes con trực tiếp, không bao cháu)
      const directText = Array.from(el.childNodes)
        .filter(n => n.nodeType === 3)
        .map(n => n.textContent.trim())
        .join("")
        .trim();
      if (directText === target) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.width < 200 && r.height < 100) {
          // Tìm parent clickable
          const clickable = el.closest('button, [role="button"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="radio"], [role="tab"]') || el;
          console.log(`[AICOMPLEX] Click option "${target}" via direct-text:`, clickable);
          clickable.click();
          await sleep(300);
          return true;
        }
      }
    }

    // Lượt 2: Tìm element có textContent (toàn bộ) === target và đủ nhỏ
    for (const el of all) {
      if (isInsideExtension(el) || !isVisible(el)) continue;
      const fullText = (el.textContent || "").trim();
      if (fullText === target) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.width < 200 && r.height < 100) {
          const clickable = el.closest('button, [role="button"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="radio"], [role="tab"]') || el;
          console.log(`[AICOMPLEX] Click option "${target}" via full-text:`, clickable);
          clickable.click();
          await sleep(300);
          return true;
        }
      }
    }

    // Lượt 3: Tìm button/clickable có chứa text này (không nhất thiết bằng nguyên văn) - dùng cho trường hợp button có icon + text
    const clickables = $$('button, [role="button"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="radio"], [role="tab"]', popup);
    for (const el of clickables) {
      if (isInsideExtension(el) || !isVisible(el)) continue;
      const fullText = (el.textContent || "").trim();
      // Match khi text của button CHỈ là target (có thể có khoảng trắng/newline xung quanh)
      // Ví dụ: button chứa "  16:9  " hoặc "<svg/>16:9" -> textContent = "16:9"
      if (fullText === target) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.width < 200 && r.height < 100) {
          console.log(`[AICOMPLEX] Click option "${target}" via clickable:`, el);
          el.click();
          await sleep(300);
          return true;
        }
      }
    }

    console.warn(`[AICOMPLEX] Không tìm thấy option "${target}" trong popup`);
    return false;
  }

  async function configureFlowSettings() {
    const settingsBtn = findFlowSettingsButton();
    if (!settingsBtn) {
      toast("⚠️ Không tìm thấy ô 'Nano Banana Pro' trên Flow", "error");
      return false;
    }

    console.log("[AICOMPLEX] Click vào nút setting:", settingsBtn);
    // Click vào ô "Nano Banana Pro x4" để mở popup
    settingsBtn.click();
    await sleep(1000);

    // Đợi popup setting xuất hiện (tối đa 5s)
    const popup = await waitFor(() => findOpenSettingsPopup(), 5000, 200);
    if (!popup) {
      toast("⚠️ Popup setting không mở được", "error");
      console.warn("[AICOMPLEX] Không tìm thấy popup sau khi click");
      return false;
    }
    console.log("[AICOMPLEX] Popup setting đã mở:", popup);

    // 1. Chọn tỷ lệ ảnh (16:9 / 4:3 / 1:1 / 3:4 / 9:16)
    console.log(`[AICOMPLEX] Chọn tỷ lệ: ${state.aspect}`);
    const aspectOk = await clickOptionInPopup(state.aspect, popup);
    if (!aspectOk) {
      toast(`⚠️ Không click được tỷ lệ ${state.aspect}`, "error");
    }
    await sleep(400);

    // 2. Chọn số ảnh (x1 / x2 / x3 / x4)
    const countLabel = "x" + state.imageCount;
    console.log(`[AICOMPLEX] Chọn số ảnh: ${countLabel}`);
    const countOk = await clickOptionInPopup(countLabel, popup);
    if (!countOk) {
      toast(`⚠️ Không click được số ảnh ${countLabel}`, "error");
    }
    await sleep(400);

    // 3. Đổi model (nếu khác Nano Banana Pro)
    if (state.model && state.model !== "Nano Banana Pro") {
      console.log(`[AICOMPLEX] Đổi model: ${state.model}`);
      // Trong popup tìm dropdown chứa "Nano Banana Pro"
      const modelDropdowns = $$('button, [role="button"], [role="combobox"]', popup);
      const modelDropdown = modelDropdowns.find(b => /Nano Banana Pro/i.test(b.textContent || ""));
      if (modelDropdown) {
        modelDropdown.click();
        await sleep(600);
        // Sau khi mở dropdown -> tìm option model trong toàn document (vì dropdown menu có thể mở ra ngoài popup)
        const all = $$('[role="option"], [role="menuitem"], li, button, div, span');
        for (const el of all) {
          if (isInsideExtension(el) || !isVisible(el)) continue;
          const t = (el.textContent || "").trim();
          if (t === state.model) {
            const r = el.getBoundingClientRect();
            if (r.width < 300 && r.height < 80) {
              (el.closest('button, [role="option"], [role="menuitem"]') || el).click();
              await sleep(400);
              break;
            }
          }
        }
      } else {
        console.warn("[AICOMPLEX] Không tìm thấy dropdown model");
      }
    }

    // Đóng popup: ESC + click ra ngoài
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, which: 27, bubbles: true }));
    await sleep(200);
    document.body.click();
    await sleep(300);
    return true;
  }

  // ==================== ACTIONS ====================
  // Giả lập gõ phím Enter vào ô prompt để Flow gen
  async function pressEnterOnPrompt(promptEl) {
    if (!promptEl) return false;
    promptEl.focus();
    promptEl.click();
    await sleep(150);

    // Dispatch keydown -> keypress -> keyup cho phím Enter
    const enterEvents = ["keydown", "keypress", "keyup"];
    for (const type of enterEvents) {
      const ev = new KeyboardEvent(type, {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      });
      promptEl.dispatchEvent(ev);
      await sleep(20);
    }
    return true;
  }

  // Core: load 1 lần (paste ảnh + đợi xong + gõ prompt + chọn setting)
  async function performLoadOnce() {
    const promptEl = findFlowPromptInput();
    if (!promptEl) {
      throw new Error("Không tìm thấy ô prompt Flow");
    }

    // Tổng số ảnh kỳ vọng (1 nếu chỉ có ảnh chính, 2 nếu có cả ref)
    const expectedImages = (state.mainImage ? 1 : 0) + (state.refImage ? 1 : 0);

    // 1. Paste ảnh chính TRƯỚC
    await pasteImageIntoPrompt(state.mainImage, promptEl);
    await sleep(800);

    // 2. Paste ảnh tham chiếu (nếu có)
    if (state.refImage) {
      const promptElRef = findFlowPromptInput();
      await pasteImageIntoPrompt(state.refImage, promptElRef);
      await sleep(800);
    }

    // 3. ĐỢI ẢNH UPLOAD XONG 100% (BẮT BUỘC)
    toast(`⏳ Đang chờ ảnh upload xong (${expectedImages} ảnh)...`, "info");
    const imagesReady = await waitForImagesReady(expectedImages, 60000);
    if (!imagesReady) {
      throw new Error(`Ảnh chưa upload xong sau 60s. Có ${countImageThumbnailsInPrompt()}/${expectedImages} ảnh.`);
    }
    toast(`✅ Ảnh đã sẵn sàng (${expectedImages} ảnh)`, "success");
    await sleep(500);

    // 4. Gõ prompt SAU KHI ảnh đã sẵn sàng
    const promptElNow = findFlowPromptInput();
    await typeIntoFlow(promptElNow, state.prompt);
    await sleep(400);
  }

  async function loadSettingsToFlow() {
    if (!state.mainImage) {
      toast("Vui lòng tải ảnh chính trước!", "error");
      return;
    }
    const promptEl = findFlowPromptInput();
    if (!promptEl) {
      toast("Không tìm thấy Flow! Hãy mở labs.google/fx trước.", "error");
      return;
    }

    toast("⏳ Đang chuyển dữ liệu sang Flow...", "info");
    try {
      await performLoadOnce();
      toast("✅ Đã load xong! Nhấn Run để chạy.", "success");
    } catch (e) {
      console.error("[AICOMPLEX] Load error:", e);
      toast("Lỗi: " + e.message, "error");
    }
  }

  // Đếm số thumbnail ảnh đang hiển thị trong khu vực ô prompt của Flow
  function countImageThumbnailsInPrompt() {
    const promptEl = findFlowPromptInput();
    if (!promptEl) return 0;

    // Lấy container bao quanh ô prompt (chứa cả ảnh thumbnail + nút setting)
    let container = promptEl.closest("form");
    if (!container) {
      let p = promptEl.parentElement;
      for (let i = 0; i < 6 && p; i++) { container = p; p = p.parentElement; }
    }
    if (!container) return 0;

    const promptRect = promptEl.getBoundingClientRect();
    let count = 0;

    // Tìm các <img> thumbnail trong container - thumbnail thường nhỏ (40-120px)
    const imgs = $$("img", container);
    for (const img of imgs) {
      if (isInsideExtension(img)) continue;
      if (!isVisible(img)) continue;
      const r = img.getBoundingClientRect();
      // Chỉ đếm ảnh nhỏ (thumbnail), không đếm icon/avatar
      if (r.width >= 30 && r.width <= 150 && r.height >= 30 && r.height <= 150) {
        // Phải nằm trong khu vực ô prompt (gần nó)
        if (r.top >= promptRect.top - 100 && r.bottom <= promptRect.bottom + 100) {
          // Phải là ảnh đã load xong (complete + có naturalWidth)
          if (img.complete && img.naturalWidth > 0) {
            count++;
          }
        }
      }
    }

    // Tìm thêm các div có background-image (Flow đôi khi dùng div bg thay vì <img>)
    const divs = $$("div", container);
    for (const div of divs) {
      if (isInsideExtension(div)) continue;
      if (!isVisible(div)) continue;
      const bg = window.getComputedStyle(div).backgroundImage;
      if (bg && bg !== "none" && (bg.includes("url(") || bg.includes("data:"))) {
        const r = div.getBoundingClientRect();
        if (r.width >= 30 && r.width <= 150 && r.height >= 30 && r.height <= 150) {
          if (r.top >= promptRect.top - 100 && r.bottom <= promptRect.bottom + 100) {
            count++;
          }
        }
      }
    }

    return count;
  }

  // Kiểm tra có loading indicator (spinner/skeleton) trong khu vực ô prompt không
  function hasLoadingIndicatorInPrompt() {
    const promptEl = findFlowPromptInput();
    if (!promptEl) return false;
    let container = promptEl.closest("form");
    if (!container) {
      let p = promptEl.parentElement;
      for (let i = 0; i < 6 && p; i++) { container = p; p = p.parentElement; }
    }
    if (!container) return false;

    // Tìm các element có dấu hiệu loading
    const loadingSelectors = [
      '[role="progressbar"]',
      '[aria-busy="true"]',
      '.loading', '.spinner', '.skeleton',
      '[class*="loading" i]', '[class*="spinner" i]', '[class*="skeleton" i]',
      '[class*="progress" i]'
    ];
    for (const sel of loadingSelectors) {
      try {
        const els = $$(sel, container);
        for (const el of els) {
          if (isInsideExtension(el)) continue;
          if (isVisible(el)) return true;
        }
      } catch {}
    }

    // Kiểm tra có animation đang chạy (spinner thường có animation)
    const animated = $$("svg, div", container);
    for (const el of animated) {
      if (isInsideExtension(el)) continue;
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 60 || r.height > 60) continue; // Spinner thường nhỏ
      const style = window.getComputedStyle(el);
      if (style.animationName && style.animationName !== "none") {
        return true;
      }
    }
    return false;
  }

  // Đợi ảnh upload xong 100% vào ô prompt
  async function waitForImagesReady(expectedCount, timeout = 60000) {
    const start = Date.now();
    let stableTicks = 0;
    let lastCount = -1;

    while (Date.now() - start < timeout) {
      const currentCount = countImageThumbnailsInPrompt();
      const loading = hasLoadingIndicatorInPrompt();

      // Đủ số ảnh + không còn loading indicator
      if (currentCount >= expectedCount && !loading) {
        // Đợi count ổn định liên tục 3 lần (1.5s) để chắc chắn
        if (currentCount === lastCount) {
          stableTicks++;
          if (stableTicks >= 3) {
            console.log(`[AICOMPLEX] Ảnh đã sẵn sàng: ${currentCount} thumbnails`);
            return true;
          }
        } else {
          stableTicks = 0;
          lastCount = currentCount;
        }
      } else {
        stableTicks = 0;
        lastCount = currentCount;
      }
      await sleep(500);
    }
    console.warn(`[AICOMPLEX] Hết thời gian chờ ảnh (${timeout}ms). Có ${countImageThumbnailsInPrompt()}/${expectedCount}`);
    return false;
  }

  async function runOnFlow() {
    if (!state.mainImage) {
      toast("Vui lòng tải ảnh chính trước!", "error");
      return;
    }
    const promptEl = findFlowPromptInput();
    if (!promptEl) {
      toast("Không tìm thấy Flow! Hãy mở labs.google/fx trước.", "error");
      return;
    }

    const times = parseInt(state.runCount.replace("x", ""), 10) || 1;
    toast(`▶ Bắt đầu chạy ${times} lượt...`, "info");

    for (let i = 0; i < times; i++) {
      try {
        // BƯỚC 1: Load lại setting (paste ảnh + gõ prompt + chọn setting)
        toast(`Lượt ${i + 1}/${times}: đang load setting...`, "info");
        await performLoadOnce();
        await sleep(500);

        // BƯỚC 2: Gõ Enter để Flow gen
        const target = findFlowPromptInput();
        if (!target) {
          toast(`⚠️ Mất ô prompt ở lượt ${i + 1}`, "error");
          return;
        }
        await pressEnterOnPrompt(target);
        toast(`✅ Lượt ${i + 1}/${times} đã gửi`, "success");
        await sleep(2500);

        // BƯỚC 3: Đợi Flow gen xong trước khi sang lượt tiếp
        if (i < times - 1) {
          toast(`⏳ Chờ Flow gen lượt ${i + 1}...`, "info");
          await sleep(15000);
        }
      } catch (e) {
        console.error(`[AICOMPLEX] Lỗi ở lượt ${i + 1}:`, e);
        toast(`Lỗi ở lượt ${i + 1}: ${e.message}`, "error");
        return;
      }
    }
    toast(`🎉 Hoàn tất ${times} lượt!`, "success");
  }

  // ==================== EVENTS ====================
  function bindEvents(root) {
    buildTabs();
    refreshOptionsForTab(state.activeTab);

    fillSelect($("#aic-runcount"), RUN_COUNTS, state.runCount, false);

    $("#aic-congtrinh").addEventListener("change", e => { slotValues.congTrinh = e.target.value; state.congTrinh = e.target.value; rebuildPrompt(); });
    $("#aic-phongcach").addEventListener("change", e => { slotValues.phongCach = e.target.value; state.phongCach = e.target.value; rebuildPrompt(); });
    $("#aic-boicanh").addEventListener("change", e => { slotValues.boiCanh = e.target.value; state.boiCanh = e.target.value; rebuildPrompt(); });
    $("#aic-anhsang").addEventListener("change", e => { slotValues.anhSang = e.target.value; state.anhSang = e.target.value; rebuildPrompt(); });
    $("#aic-template").addEventListener("change", e => { slotValues.template = e.target.value; state.template = e.target.value; rebuildPrompt(); });
    $("#aic-goccamera").addEventListener("change", e => { slotValues.gocCamera = e.target.value; state.gocCamera = e.target.value; rebuildPrompt(); });
    $("#aic-kientruc").addEventListener("change", e => { slotValues.kienTruc = e.target.value; state.kienTruc = e.target.value; rebuildPrompt(); });
    $("#aic-noithatgc").addEventListener("change", e => { slotValues.noiThatGc = e.target.value; state.noiThatGc = e.target.value; rebuildPrompt(); });

    $("#aic-runcount").addEventListener("change", e => state.runCount = e.target.value);

    $("#aic-prompt").addEventListener("input", e => {
      const txt = e.target.value;
      let base = txt;
      ["template", "congTrinh", "phongCach", "boiCanh", "anhSang", "gocCamera", "kienTruc", "noiThatGc"].forEach(k => {
        if (slotValues[k]) base = base.split(slotValues[k]).join("");
      });
      basePrompt = base.replace(/,\s*,/g, ",").replace(/^,\s*|,\s*$/g, "").trim();
      state.prompt = txt;
    });

    attachUpload($("#aic-upload-main"), "main");
    attachUpload($("#aic-upload-ref"), "ref");

    $("#aic-donate").addEventListener("click", e => {
      e.stopPropagation();
      openDonateModal();
    });
    $("#aic-min").addEventListener("click", () => {
      state.collapsed = true;
      root.classList.add("aic-collapsed");
      saveState();
    });
    root.querySelector(".aic-mini-icon").addEventListener("click", () => {
      if (state.collapsed) {
        state.collapsed = false;
        root.classList.remove("aic-collapsed");
        saveState();
      }
    });

    makeDraggable(root, root.querySelector(".aic-header"));
    $("#aic-load").addEventListener("click", loadSettingsToFlow);
    $("#aic-run").addEventListener("click", runOnFlow);
  }

  function makeDraggable(panel, handle) {
    let dragging = false, sx = 0, sy = 0, sl = 0, st = 0;
    handle.addEventListener("mousedown", e => {
      if (e.target.closest("button")) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      const r = panel.getBoundingClientRect();
      sl = r.left; st = r.top;
      panel.style.right = "auto";
      panel.style.left = sl + "px";
      panel.style.top = st + "px";
      e.preventDefault();
    });
    document.addEventListener("mousemove", e => {
      if (!dragging) return;
      panel.style.left = (sl + e.clientX - sx) + "px";
      panel.style.top = (st + e.clientY - sy) + "px";
    });
    document.addEventListener("mouseup", () => dragging = false);
  }

  function saveState() {
    try {
      chrome.storage.local.set({
        aicComplexState: {
          collapsed: state.collapsed, activeTab: state.activeTab,
          runCount: state.runCount
        }
      });
    } catch {}
  }

  function loadState(cb) {
    try {
      chrome.storage.local.get("aicComplexState", data => {
        if (data.aicComplexState) Object.assign(state, data.aicComplexState);
        cb();
      });
    } catch { cb(); }
  }

  function showPanel() {
    let root = document.getElementById("aicomplex-root");
    if (root) { root.style.display = "flex"; return; }
    loadState(() => {
      root = buildUI();
      bindEvents(root);
      if (state.collapsed) root.classList.add("aic-collapsed");
    });
  }

  function togglePanel() {
    const root = document.getElementById("aicomplex-root");
    if (!root) { showPanel(); return; }
    root.style.display = (root.style.display === "none") ? "flex" : "none";
  }

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "togglePanel") { togglePanel(); sendResponse({ ok: true }); }
    return true;
  });

  showPanel();
})();
