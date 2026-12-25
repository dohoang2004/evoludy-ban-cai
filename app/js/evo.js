/* Tên, lời và màu của sáu bậc. Hình bậc nằm ở quy-dao.js (QD.bac) và anh/bac-*.svg.
   Bản vẽ 3D bằng WebGL đã bỏ 24/12/2026 để nhẹ máy; còn trong ban-luu/app-truoc-chuyen-dong-2026-12-24/js/evo.js. */
(function (g) {
  'use strict';
  const BAC = [
    { ten: 'Trái Đất', loi: 'Nơi bạn đang đứng. Chuyến đi nào cũng bắt đầu từ đây.', toi: '#74c0dc', sang: '#145f7a' },
    { ten: 'Hành tinh khổng lồ', loi: 'Bạn đã nặng hơn. Những gì học được bắt đầu kéo nhau thành vành đai.', toi: '#e0b98c', sang: '#75501f' },
    { ten: 'Sao', loi: 'Đủ nặng để tự phát sáng. Bạn nói được mà không cần ai mồi.', toi: '#ecbd55', sang: '#765200' },
    { ten: 'Siêu tân tinh', loi: 'Lõi cũ vỡ tung để nhường chỗ cho thứ lớn hơn. Thói quen cũ ở lại phía sau.', toi: '#f0876a', sang: '#a03c26' },
    { ten: 'Thiên hà', loi: 'Hàng nghìn điểm sáng quay quanh một tâm. Từng phần rời đã thành hệ thống.', toi: '#adcaea', sang: '#2d537c' },
    { ten: 'Lỗ đen vũ trụ', loi: 'Nặng tới mức ánh sáng cũng không thoát. Cái mới tới gần là bị hút vào và thành của bạn.', toi: '#f5e9d3', sang: '#3a3327' }
  ];
  g.EVO = { BAC };
})(window);
