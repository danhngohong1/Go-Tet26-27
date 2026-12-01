# -*- coding: utf-8 -*-
"""Nhịp an ủi theo tâm trạng của khách (hướng C).
Mỗi tâm trạng: từ khóa (có dấu / không dấu), 2 câu an ủi (thu giọng), chữ hợp lòng kèm thơ lục bát, lời chúc."""
HOI=" Con còn muốn cầu thêm gì không?"
MOODS={
 # thứ tự ưu tiên: cụ thể trước, chung chung sau
 "nang":{"an_ui":["Thầy nghe con nói mà thương lắm. Con không một mình đâu. Hãy kể với người thân, hay người con tin cậy nhé. Thầy viết cho con chữ An, mong lòng con yên lại."],
  "chu":[("An","Con ơi, con chẳng một mình","Bên con vẫn có bao tình yêu thương")],
  "chuc":"Thầy mong {n} nhớ rằng con không một mình. Có chuyện gì, hãy kể với người con tin cậy nhé."},
 "om":{"an_ui":["Nghe con kể, thầy thương lắm. Thầy cầu cho con và người nhà sớm khỏe lại.","Sức khỏe là quý nhất, con ạ. Thầy viết cho con một chữ, mong mọi người mau khỏe."],
  "chu":[("Khang","Mong con khỏe lại từng ngày","Xuân về sức mới, đong đầy niềm vui"),("An Khang","An khang đến với nhà mình","Người thân khỏe mạnh, an bình quanh năm")],
  "chuc":"Thầy chúc {n} và người nhà mau khỏe, năm mới an khang, ăn ngon ngủ yên."},
 "tinh":{"an_ui":["Chuyện tình cảm làm lòng mình đau lắm, thầy biết. Duyên lành sẽ đến đúng lúc thôi con.","Người đi thì để người đi, mình giữ lòng mình cho ấm. Thầy viết cho con một chữ nhé."],
  "chu":[("Tâm","Người đi để lại khoảng trời","Lòng con rộng mở, đón lời yêu thương"),("Duyên","Duyên lành chẳng ở đâu xa","Xuân về gõ cửa, ghé qua hiên nhà"),("Hạnh Phúc","Thương mình trước đã con ơi","Rồi người thương sẽ tới nơi bên mình")],
  "chuc":"Thầy chúc {n} lòng sớm nhẹ, năm mới gặp được người thương mình thật lòng."},
 "xui":{"an_ui":["Năm cũ chưa thuận thì năm mới sẽ khác. Qua cơn mưa, trời lại sáng con ạ.","Vấp một lần là để đi vững hơn. Thầy tin năm nay con sẽ đứng dậy, đi tiếp."],
  "chu":[("Thuận","Qua cơn mưa gió phong ba","Năm nay trời sáng, mở ra lối về"),("Chí","Ngã rồi lại đứng lên thôi","Chí bền như núi, đất trời cũng thương"),("Bình An","Năm cũ khép lại muộn phiền","Năm mới bình yên, vững thuyền ra khơi")],
  "chuc":"Thầy chúc {n} năm mới đổi vận, việc gì cũng hanh thông, may mắn theo về."},
 "met":{"an_ui":["Năm qua con vất vả nhiều rồi. Năm nay nhớ thương mình hơn một chút nhé.","Gánh nặng thì đặt xuống một lúc cũng được, con ạ. Thầy viết cho con chữ để lòng thảnh thơi."],
  "chu":[("An","Nghỉ ngơi một chút cho lòng","Năm nay thong thả, việc xong nhẹ nhàng"),("Nhẫn","Đường dài đi chậm mà xa","Bình tâm từng bước, vượt qua mọi điều"),("Khang","Thân khang thì trí mới minh","Năm nay nhớ giữ sức mình con nha")],
  "chuc":"Thầy chúc {n} năm mới bớt lo toan, ăn ngon ngủ yên, làm việc gì cũng nhẹ nhàng."},
 "lo":{"an_ui":["Thầy nghe rồi. Đừng lo quá con nhé, việc gì đến rồi sẽ có cách.","Lo thì nhiều, mà việc thì từng bước một. Con cứ bình tâm, thầy viết cho con chữ an lòng."],
  "chu":[("Bình An","Lo âu gác lại một bên","Lòng an thì mọi việc nên tự thành"),("An","Bình tâm như mặt hồ thu","Gió qua chẳng gợn, sương mù cũng tan"),("Thuận","Việc gì đến sẽ có đường","Thuận buồm xuôi gió, con thương lấy mình")],
  "chuc":"Thầy chúc {n} năm mới bình tâm, mọi việc rồi sẽ đâu vào đấy."},
 "buon":{"an_ui":["Ừ, thầy nghe rồi. Buồn thì cứ buồn một chút, rồi xuân về, lòng con sẽ nhẹ thôi.","Thầy hiểu mà. Ai cũng có lúc buồn, con ạ. Để thầy viết cho con một chữ, cho lòng ấm lại."],
  "chu":[("An","Buồn rồi sẽ hóa niềm vui","Xuân sang gió ấm đẩy lùi ưu phiền"),("Tâm","Lòng con như nước trong veo","Muộn phiền rồi cũng trôi theo dòng đời"),("Hạnh Phúc","Thương mình một chút con ơi","Niềm vui nhỏ nhặt khắp nơi đợi chờ")],
  "chuc":"Thầy chúc {n} sớm vui trở lại, năm mới có thật nhiều người thương ở bên."},
}
# câu thoại để thu giọng: comf_* có câu hỏi tiếp (bước hỏi điều mong cầu), comfn_* không hỏi (khi khách kể ở bước gửi gắm)
LINES={}
for m,d in MOODS.items():
    for i,t in enumerate(d["an_ui"]):
        LINES[f"comfn_{m}_{i}"]=t
        if m!="nang": LINES[f"comf_{m}_{i}"]=t+HOI
