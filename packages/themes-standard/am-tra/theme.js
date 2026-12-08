import {makeTheme} from './compose.js';
const markup=[
  {
    "id": "bia",
    "provides": [],
    "html": ""
  },
  {
    "id": "loi-moi",
    "provides": [
      "when",
      "where"
    ],
    "html": ""
  },
  {
    "id": "hai-nguoi",
    "provides": [],
    "html": ""
  },
  {
    "id": "anh-cung-nhau",
    "provides": [],
    "html": ""
  },
  {
    "id": "lich-cuoi",
    "provides": [],
    "html": ""
  },
  {
    "id": "anh-ngay-chung-doi",
    "provides": [],
    "html": ""
  },
  {
    "id": "album",
    "provides": [
      "album"
    ],
    "html": ""
  },
  {
    "id": "xac-nhan",
    "provides": [
      "rsvp"
    ],
    "html": "<div class=\"reply-section\"><div class=\"reply-inner section-wrap\"><header class=\"reply-intro reveal\"><h2 class=\"section-title\">Xác nhận tham dự</h2></header>[[RSVP]]</div></div>"
  },
  {
    "id": "loi-chuc",
    "provides": [
      "guestbook"
    ],
    "html": "<div class=\"wishes-section section-wrap\"><div class=\"reveal\"><h2 class=\"section-title\">Sổ lời chúc</h2>[[WISHES]]</div>[[WISH]]</div>"
  },
  {
    "id": "mung-cuoi",
    "provides": [
      "gift"
    ],
    "html": "[[GIFT]]"
  },
  {
    "id": "cam-on",
    "provides": [],
    "finale": true,
    "html": ""
  }
];
export default makeTheme({id:'am-tra',name:'Ấm Trà',markup,jade:true});
