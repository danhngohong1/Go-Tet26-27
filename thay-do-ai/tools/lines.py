# -*- coding: utf-8 -*-
CHU={ # chữ: (category, meaning)
"Thọ":("suckhoe","Thọ là sống lâu, sống khỏe, sống vui bên con cháu."),
"An Khang":("suckhoe","An Khang là thân an, tâm khang, mạnh khỏe và bình yên suốt năm."),
"Khang":("suckhoe","Khang là khỏe mạnh, tràn đầy sinh lực."),
"Lộc":("tailoc","Lộc là phần may mắn trời ban, đến đúng lúc, đủ đầy."),
"Phát Tài":("tailoc","Phát Tài là làm ăn hanh thông, tiền tài nảy nở như mầm xuân."),
"Thịnh Vượng":("tailoc","Thịnh Vượng là ngày càng sung túc, làm gì cũng phát đạt."),
"Tài":("tailoc","Tài là tiền tài và cả tài năng, có tài thì ắt có lộc."),
"Thành":("sunghiep","Thành là nên việc, điều đã quyết, ắt sẽ thành."),
"Chí":("sunghiep","Chí là ý chí bền bỉ, đường xa mấy cũng tới."),
"Thành Công":("sunghiep","Thành Công là công sức bỏ ra, đều được đền đáp xứng đáng."),
"Hưng Thịnh":("sunghiep","Hưng Thịnh là sự nghiệp đi lên, ngày một vững vàng."),
"Trí":("hochanh","Trí là sự sáng suốt, học một hiểu mười."),
"Đỗ Đạt":("hochanh","Đỗ Đạt là thi đâu đỗ đó, công sức chăm chỉ được đền đáp."),
"Học":("hochanh","Học là chăm chỉ mỗi ngày, kiến thức sẽ theo con suốt đời."),
"Hòa":("giadao","Hòa là gia hòa vạn sự hưng, nhà êm ấm thì việc gì cũng thuận."),
"Phúc":("giadao","Phúc là điều tốt lành, con cháu sum vầy, ông bà mạnh khỏe."),
"Hiếu":("giadao","Hiếu là lòng biết ơn cha mẹ, gốc của mọi điều tốt đẹp."),
"Gia Hòa":("giadao","Gia Hòa là cả nhà hòa thuận, yêu thương nhau."),
"Duyên":("tinhduyen","Duyên là sợi chỉ hồng, gặp đúng người, đúng lúc."),
"Tâm":("tinhduyen","Tâm là lòng trong sáng, yêu thương tự tìm đến."),
"Hạnh Phúc":("tinhduyen","Hạnh Phúc là có người thương bên cạnh, ngày nào cũng vui."),
"An":("binhan","An là yên ổn, đi đến nơi, về đến chốn."),
"Bình An":("binhan","Bình An là một năm êm đềm, không lo không nghĩ."),
"Nhẫn":("binhan","Nhẫn là một điều nhịn, chín điều lành, lòng nhẹ thì đời nhẹ."),
"Thuận":("binhan","Thuận là mọi việc thuận buồm xuôi gió."),
"Như Ý":("thaychon","Như Ý là điều con mong, đều được như ý."),
"Đức":("thaychon","Đức là sống tử tế, phúc đức để lại cho mai sau."),
"Tín":("thaychon","Tín là giữ chữ tín, người người đều tin quý."),
"Cát Tường":("thaychon","Cát Tường là điềm lành, may mắn theo con cả năm."),
}
CAT_SAY={"suckhoe":"Sức khỏe là vàng, có sức khỏe là có tất cả.","tailoc":"Muốn phát tài à? Năm Mùi lộc nhiều lắm đấy con.","sunghiep":"Có chí thì nên. Công danh năm nay sẽ hanh thông.","hochanh":"Ham học thì thầy thương. Chữ này dành cho người chăm chỉ.","giadao":"Gia hòa vạn sự hưng. Nhà êm ấm thì việc gì cũng thuận.","tinhduyen":"Ồ, chuyện duyên phận à? Thầy giữ bí mật cho con.","binhan":"Bình an là phúc lớn nhất đấy con ạ.","thaychon":"Được, để thầy nhìn con rồi chọn chữ hợp nhất."}
CLOSE=["Thầy chúc con năm mới vạn sự như ý!","Thầy chúc con năm mới an khang, mọi điều tốt lành!","Giữ chữ này bên mình, may mắn theo con cả năm nhé!"]
LINES={
"greet":"Chúc mừng năm mới! Thầy là ông đồ, ngồi cho chữ ở đây. Con tên là gì nào?",
"name_ok":"À, cái tên đẹp lắm! Thế năm mới này, con đang muốn cầu điều gì?",
"note_ok":"Được rồi. Con chờ thầy một chút... thầy mài mực, hạ bút đây.",
"again":"Được, thầy viết thêm cho con một chữ nữa.",
"photo":"Nào, cười thật tươi! Chụp xong thầy lồng khung cho.",
"photo_ok":"Đẹp quá! Mang về làm kỷ niệm nhé.",
"photo_err":"Ảnh này thầy chưa đọc được, con chụp lại giúp thầy nhé.",
"test":"Thầy đây. Con nghe rõ tiếng thầy không?",
}
for k,v in CAT_SAY.items(): LINES["cat_"+k]=v+" Con còn muốn cầu thêm gì không?"
for i,c in enumerate(CHU): LINES[f"give_{i}"]=f"Xong rồi! Chữ {c}, thầy viết tặng riêng con. Con cầm lấy nhé!"
for i,(c,(cat,m)) in enumerate(CHU.items()): LINES[f"mean_{i}"]=m+" "+CLOSE[i%3]
