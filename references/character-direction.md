# Character direction

- Format: 2D side-view arcade fighter, visual direction from mounted mockup v1.
- Lu Bu: MNQ-XH05 is the primary appearance reference. Also consult MNP-XH15 for weapon and accessory design; do not silently replace the base model.
- Lu Bu must include a bow as well as his halberd. Include mounted combat; bow attack mechanics remain proposals until implemented.
- Zhao Yun: MNP-XH05, including the white mechanical dragon horse.
- Zhao Yun now has a cobalt-blue cape with white lining and gold hem across moving, static and mounted sprites (user-requested game customization).
- Lu Bu's melee uses horizontal sweep, rising slash and overhead chop sequences. Mounted melee/skill frames must include the entire rider and horse; never splice clipped upper/lower layers.
- Dian Wei (Điển Vi) and Ma Chao (Mã Siêu) are now playable. Source briefs/product images remain under `next-characters/`; generated art, action atlases and ultimate frames are in `assets/characters/` and `assets/animation/`.
- Generated mockup v1 is a concept, not an exact reproduction or playable game. It does not yet show Lu Bu's bow.

## Reference sources

- MNQ-XH05 official product gallery: https://www.mdhtoy.com/MNQ/37.html
- Motor Nuclear official MNQ-05 bow assembly video, titled 摩动核MNQ-05吕布武器破天云惧弓安装方法: https://www.bilibili.com/video/BV1Zu411f7eq/
- MNP-XH15 accessory list (retailer): https://gundamit.com/motor-nuclear-mnp-xh15-lu-bu-model-kit_p9493.html
  - Lists halberd, bow, arrow and crossbow, plus mounting connectors.
  - Translated accessory names vary across sellers; avoid treating translations as canonical.
- Zhao Yun and horse photo source: https://gundamcentralshop.com/products/motor-nuclear-mnp-xh05-zhaoyun-horse

## Roster v7 — ảnh trên màn chọn

Ảnh quảng bá/sản phẩm được sao chép vào `assets/boxart/` để game không phụ thuộc hotlink. Đây là ảnh quảng bá và ảnh mô hình, chưa khẳng định cả bốn là tranh in trên vỏ hộp. Sprite trong trận vẫn dùng atlas hiện tại.

- Lữ Bố MNQ-XH05: `references/lu-bu.jpg`, trang hãng https://www.mdhtoy.com/MNQ/37.html.
- Triệu Vân MNP-XH05: `references/zhao-yun.jpg`, ảnh quảng bá cùng Bạch Long Mã đã dùng làm tham chiếu dự án.
- Điển Vi MNP-XH16: `references/next-characters/dian-wei/full-body.jpg`, gallery https://vcagundam.sg/products/mnp-xh16-dian-wei.
- Mã Siêu MNP-XH17: `references/next-characters/ma-chao/product-reference.jpg`, gallery https://www.zonegunpla.com/en/products/motor-nuclear-mnp-xh17-ma-chao.

Ảnh bổ sung `zhao-box.webp` tải từ gallery https://cooldragonhobby.ca/products/motor-nuclear-mnp-xh05-zhao-yun-retail-box-version là ảnh sản phẩm cưỡi ngựa, chưa dùng trong UI. `dianwei-promo.jpg` là ảnh tiêu đề gallery, chưa dùng trong UI.
