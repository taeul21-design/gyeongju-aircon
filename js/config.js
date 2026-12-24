/* =========================================================================
   사이트 설정 파일 — 공개 전에 이 파일의 값만 채우면 됩니다.
   -------------------------------------------------------------------------
   1) 상호·전화·주소·계좌 등 기본 정보
   2) SNS 계정 주소 (비워 두면 "준비 중" 안내가 나옵니다)
   3) 견적 신청 방식 (client = 문자/카카오톡/전화 연결, server = 서버 접수)
   ========================================================================= */

window.SITE_CONFIG = {
  /* ---------- 1. 업체 기본 정보 (공개 전 반드시 채우기) ---------- */
  legalName: "경주 삼성 시스템에어컨 설치서비스 전문점",  // 상호 전체 이름(푸터·저작권 표시)
  brand: "경주삼성 시스템에어컨",           // 로고에 크게 나오는 이름
  brandSuffix: "설치서비스 전문점",         // 로고 옆 작은 글씨
  ceo: "홍영도",                          // 대표자명
  phone: "010-9374-8999",                // 대표 전화번호 (표시용, 하이픈 포함)
  phoneAlt: "",                          // 보조 번호(없으면 빈칸)
  address: "경북 경주시 강변로 156",        // 사업장 주소
  addressDetail: "(사정동)",              // 상세 주소(없으면 빈칸)
  serviceArea: "경주시 전역 · 경주 인근(포항·영천·경산 일부)",
  hours: "평일 08:00 – 19:00 · 토요일 09:00 – 17:00",
  hoursNote: "긴급 누수·고장 출동은 24시간 상담 가능",
  bizNo: "757-01-03793",                // 사업자등록번호
  since: "2012",                         // 창업 연도 (없으면 빈칸)

  /* ---------- 2. SNS 계정 주소 ----------
     예시)
       youtube:   "https://www.youtube.com/@계정명"
       blog:      "https://blog.naver.com/아이디"
       instagram: "https://www.instagram.com/아이디"
     비워 두면 버튼은 "준비 중" 안내만 표시합니다. */
  sns: {
    youtube: "",
    blog: "https://blog.naver.com/hyd0506",
    instagram: ""
  },

  /* ---------- 3. 카카오톡 채널 ----------
     카카오톡 채널 관리자센터에서 받은 채팅 주소.
     예: "https://pf.kakao.com/_xxxxxxx/chat"
     비워 두면 카카오톡 버튼은 "준비 중" 안내만 표시합니다. */
  kakaoChannel: "",

  /* ---------- 4. 견적 신청 방식 ----------
     "client" : 방문자 휴대폰의 문자/카카오톡/전화로 바로 접수 (현재 설정)
     "server" : 아래 endpoint 로 JSON 을 POST 하는 서버 접수 폼
     서버를 붙일 때는 js/main.js 의 submitEnquiry() 주석을 참고하세요. */
  formMode: "client",
  enquiryEndpoint: "",                   // 예: "https://api.example.com/enquiry"

  /* ---------- 5. 화면 문구 ---------- */
  heroLine1: "경주 삼성 시스템에어컨",
  heroLine2: "설치부터 사후관리까지, 대표가 직접",
  heroSub: "아파트·주택, 사무실, 상가, 음식점, 학원·병원, 공장까지 — 현장을 보고 똑바로 견적합니다.",
  heroNote: "방문 견적 무료 · 당일 상담 가능",

  /* ---------- 6. 시공 사례 (사진은 assets/img 안의 파일명) ---------- */
  works: [
    { cat: "home",     catName: "아파트·주택", img: "assets/img/case-home.jpg",    title: "아파트 거실 천장형 시스템에어컨 설치", spec: "24평 · 1WAY 2대", place: "예시 이미지" },
    { cat: "office",   catName: "사무실",     img: "assets/img/case-office.jpg",  title: "사무실 4WAY 천장형 4대 시공",        spec: "60평 · 4WAY 4대", place: "예시 이미지" },
    { cat: "store",    catName: "상가·매장",   img: "assets/img/case-store.jpg",   title: "상가 노출천장 덕트·원형디퓨저 시공",  spec: "30평 · 덕트 12m", place: "예시 이미지" },
    { cat: "cafe",     catName: "음식점·카페",  img: "assets/img/case-cafe.jpg",    title: "카페 원형덕트 매립 배관 시공",        spec: "28평 · 3대", place: "예시 이미지" },
    { cat: "edu",      catName: "학원·병원",   img: "assets/img/case-edu.jpg",     title: "학원 교실 냉난방 시스템 설치",        spec: "45평 · 4대", place: "예시 이미지" },
    { cat: "factory",  catName: "공장·창고",   img: "assets/img/case-factory.jpg", title: "창고 공조기·덕트 배관 시공",         spec: "120평 · 공조기 1대", place: "예시 이미지" }
  ],

  /* ---------- 7. 고객 후기 (기본 목록) ----------
     후기를 남기기 버튼으로 접수된 내용 가운데 다시 올릴 후기를 여기에 적습니다.
     예) { name: "김OO", area: "경주 황성동 · 아파트", stars: 5, text: "..." }
     reviewApiUrl 을 채우면 아래 목록 대신 저장소에 쌓인 후기가 바로 표시됩니다. */
  reviews: [],

  /* ---------- 8. 고객 후기 바로 등록 (선택) ----------
     구글 Apps Script 웹앱 주소(https://script.google.com/macros/s/.../exec)를
     넣으면 방문자가 후기를 누르는 즉시 후기란에 등록됩니다.
     비워 두면 지금처럼 대표 번호로 문자를 보내는 방식으로 동작합니다. */
  reviewApiUrl: "https://script.google.com/macros/s/AKfycbw6cfWmsWRtVyNGuxpL0tXh0t4WOivKFIbgdaFzsQNBJZct5sqGoe6-31Huz_K9jg8r3A/exec"
};
