import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  FileDown,
  Upload,
  Plus,
  Trash2,
  CheckCircle,
  Undo2,
  RefreshCw,
  Search,
  LayoutGrid,
  Settings,
  HelpCircle,
  Truck,
  PlusCircle,
  MinusCircle,
  Image as ImageIcon,
  Edit,
  Check,
  ChevronRight,
  Info
} from "lucide-react";
import html2canvas from "html2canvas";
import JSZip from "jszip";

import { DetailPageState, LookbookItem, ColorOptionGroup, DetailCutItem, SpecItem, AiInputState } from "./types";
import { initialDetailPageState } from "./mockData";

// Curated selection of professional sneaker/lookbook photos from Unsplash (CORS-friendly direct image links)
const PRESET_APP_IMAGES = [
  {
    category: "히어로 (Hero Shots)",
    items: [
      { url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80", name: "빈티지 브라운 스웨이드" },
      { url: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80", name: "옐로우 러닝 솔" },
      { url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80", name: "레드 스포츠 에어" },
      { url: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80", name: "에어포스 라이트 퍼플" }
    ]
  },
  {
    category: "착용 화보 (Styling Model)",
    items: [
      { url: "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=80", name: "스트릿 러프 러닝" },
      { url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80", name: "어반 레트로 아웃핏" },
      { url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80", name: "스타일리시 스니커즈 레이아웃" },
      { url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80", name: "삭스 피팅 워킹" }
    ]
  },
  {
    category: "상세 컷 (Detail / Sole)",
    items: [
      { url: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80", name: "접지 와플 아웃솔" },
      { url: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80", name: "클로즈업 가죽 스티치" },
      { url: "https://images.unsplash.com/photo-1531310197839-ccf54634509e?auto=format&fit=crop&w=800&q=80", name: "러프 스포티 백라인" },
      { url: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80", name: "측면 마크 앤 텅" }
    ]
  },
  {
    category: "컬러 옵션 (Options Pack)",
    items: [
      { url: "https://images.unsplash.com/photo-1533819183879-684a921a22b2?auto=format&fit=crop&w=800&q=80", name: "올블랙 시크 솔" },
      { url: "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=800&q=80", name: "클래식 화이트 가죽" },
      { url: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80", name: "레트로 세일 캔버스" },
      { url: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80", name: "파스텔 퍼플 블루" }
    ]
  }
];

// Category-specific presets for Auto-Copy-Apply
interface CategoryPreset {
  aiInputs: AiInputState;
  sizes: string[];
  colorOptions: ColorOptionGroup[];
  specs: SpecItem[];
  noticeCs: string;
  images: {
    heroImage: string;
    feature1Image: string;
    feature2Image: string;
    lookbookItems: LookbookItem[];
    detailCuts: DetailCutItem[];
  };
  backupCopy: {
    heroBrand: string;
    heroTitle: string;
    heroHooks: string[];
    pageProductName: string;
    pageProductDesc: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
  };
}

const CATEGORY_PRESETS: Record<"shoes" | "clothing" | "bags" | "accessories", CategoryPreset> = {
  shoes: {
    aiInputs: {
      brandName: "",
      productName: "",
      targetAudience: "패션과 편안함을 동시에 중시하며 일상에서 가볍게 스포츠나 러닝을 즐기는 2030 에너제틱 슈즈 스니커즈 매니아",
      keywords: "편안함, 와플 사선 그립, 고탄성 쿠셔닝 솔, 고밀도 에어 메쉬 컴포트 갑피, 미끄럼 방지, 본사 통관 정품 보증",
      point1: "장시간 착용해도 피로감 없는 프리미엄 헤리티지 충격 흡수 쿠셔닝",
      point2: "사계절 내내 발이 숨쉬듯 쾌적하게 유지해주는 고성능 스포츠 통풍 설계"
    },
    sizes: ["225", "230", "235", "240", "245", "250", "255", "260", "265", "270", "275", "280", "285", "290"],
    colorOptions: [
      {
        id: "co-1",
        name: "옵션 01. 코랄 선셋 골드 (Sunset Orange & Cream Accent)",
        images: [
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_front_1778308479289.jpg",
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_life_1778308530398.jpg"
        ]
      }
    ],
    specs: [
      { id: "sp-1", name: "상품소재", value: "천연 가죽(소), 나일론 메쉬, 폴리에스터, 합성고무" },
      { id: "sp-2", name: "굽높이/창", value: "약 3.5cm~4cm 내외 부드러운 쿠셔닝 아웃솔" },
      { id: "sp-3", name: "치수규격", value: "220mm - 290mm (5단위 정사이즈 수입)" },
      { id: "sp-4", name: "발볼느낌", value: "정사이즈 권장 (발볼이 넓거나 웅장하신 분은 5mm 업)" },
      { id: "sp-5", name: "제조국가", value: "공식 유통 수입 관세청 통관 통과 / NIKE Inc." },
      { id: "sp-6", name: "품질보증", value: "미사용 수입 전 완제품 정품 200% 책임 보상서 동봉" }
    ],
    noticeCs: "● 배송 안내\n- 모든 상품은 이중 튼튼 두툼 박스 및 에어 패킹 처리하여 안전 발송됩니다.\n- 평일 오후 3시 이전 결제 완료 건은 당일 출고 처리를 기본 원칙으로 합니다. (공휴일 제외)\n\n● 교환 및 반품 안내\n- 실외 신발 착용 흔적이 있거나, 본품 슈박스(Original Box) 훼손, 래핑 제거 시에는 반품 처리가 제한될 수 있습니다.\n- 가죽의 미세한 공정상 주름이나 미세한 이염 흔적은 초기 제작상 불량이 아님을 미리 고지드립니다.",
    images: {
      heroImage: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_front_1778307650271.jpg",
      feature1Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_side_1778307658845.jpg",
      feature2Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_lifestyle_1775643300383.jpg",
      lookbookItems: [
        { id: "lb-1", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_front_1778307984603.jpg", type: "half" },
        { id: "lb-2", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_life_1778308037608.jpg", type: "half" }
      ],
      detailCuts: [
        { id: "dc-1", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_front_1778822756501.jpg", type: "half" },
        { id: "dc-2", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_back_1778822777800.jpg", type: "half" }
      ]
    },
    backupCopy: {
      heroBrand: "HERITAGE SNEAKER COLLECTION",
      heroTitle: "70년대 오리지널 빈티지 아카이브로 마스터 빌드하다.\n도시의 지면을 가장 우아하게 딛는 방법.",
      heroHooks: [
        "70년대 헤리티지 러닝 스포츠 실루엣을 완벽 복각 가공한 리얼 레트로 라인",
        "우수한 습기 통기성과 쾌적한 피팅감을 겸비한 프리미엄 스포티 메쉬 갑피 적용",
        "특허 고무 와플 아웃솔이 선사하는 가벼움과 흔들림 없는 완벽 밀착 접지 접지창"
      ],
      pageProductName: "",
      pageProductDesc: "오래 간직될 고밀도 복원 쿠션, 가볍고 자연스럽게 스타일 포인트가 되는 프리미엄 패션 스니커즈",
      feature1Title: "시간을 건너 깊어진 감성, 오리지널 와플 가죽 레이아웃",
      feature1Desc: "지나간 스포츠 역사의 찬란한 명작을 그대로 실물 고증해 스웨이드 고급 천연 가죽 소재 디자인으로 매끄러운 세련미를 줍니다. 텅과 힐탭 포인트 라벨이 어우러져 한 차원 격조 높은 캐주얼 스니커즈 오오티디를 완성합니다.",
      feature2Title: "지면과 완벽 충격 흡수 솔루션 고탄성 미드솔",
      feature2Desc: "수많은 기상 이변이나 불시의 자갈돌 접촉 등 거친 도로 요철 마찰 속에서도 최상의 서포트를 구축합니다. 부드럽게 팽창 복원되는 시그니처 엠보싱 미드솔 쿠션이 가착되어 있어 걸음마다 최상의 충격 차단 쾌적함을 선물합니다."
    }
  },
  clothing: {
    aiInputs: {
      brandName: "",
      productName: "",
      targetAudience: "체형을 풍성하고 조화롭게 커버 디자인해주며 세련된 헤비 텐션 캐주얼 웨어로 품격을 연출하려는 오티디 피플",
      keywords: "헤비 텐션 100% 로우루프 코튼, 드롭 숄더 오버핏 피팅, 세탁 축률 원천 완화 공정, 견고한 갈라삼봉 제봉, 최고 마감",
      point1: "쉽사리 무너지지 않는 헤비 컴팩트 스티치 원단으로 입체적 시각 실루엣 구현",
      point2: "목이나 소맷단 손상 뒤틀림 하자를 사전 예방 특수 스팬 고밀도 삼중 마이크로 직조 제봉"
    },
    sizes: ["S (90/루즈핏)", "M (95/루즈핏)", "L (100/오버핏)", "XL (105/오버핏)", "XXL (110/와이드오버핏)", "FREE (여유 있는 남녀공용 프리)"],
    colorOptions: [
      {
        id: "co-2",
        name: "옵션 01. 어반 헤비 샌드 카키 (Desert Sand & Warm Khaki Accent)",
        images: [
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_front_1775727253449_1.jpg",
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_side_1775727272024_1.jpg"
        ]
      }
    ],
    specs: [
      { id: "sp-7", name: "상품소재", value: "천연 헤비 오가닉 코튼 100% 프렌치 테리 하프 필드" },
      { id: "sp-8", name: "원단두께/무게", value: "두툼하고 탄탄함 (비침 없음) / 한 벌당 약 710g 중량 고탄성 원사" },
      { id: "sp-9", name: "치수규격", value: "S, M, L, XL, XXL (정교하게 벌룬 곡선을 조각한 와이드핏)" },
      { id: "sp-10", name: "세탁가이드", value: "미온수 중성세제 사용하여 세탁망 울코스 단독 작동 권장 (건조기 유실 훼손 주의)" },
      { id: "sp-11", name: "제조국가", value: "대한민국 수입 유통 특판 OEM 전용 마킹 정가공" },
      { id: "sp-12", name: "품질보증", value: "공정거래위원회 소비자 규정에 준거해 불량품 즉시 수거 교체" }
    ],
    noticeCs: "● 배송 안내\n- 고급 의류 전용 전신 지퍼백 완 포장 후 방수 이중 포장 백으로 당일 출고됩니다.\n- 평일 오후 3시 이전 정상 결제 완료 건은 수거 당일 처리를 지향합니다.\n\n● 교환 및 반품 안내\n- 실내 1회 피팅 외에 향수 냄새, 탈취제 투여, 원단 오염, 케어 라벨 및 행택 분실 시 교환 및 반품 접수가 거부됩니다.\n- 코튼 혼방 가공에 의한 미세한 네프(실 뭉침)는 원사의 자연스러운 현상입니다.",
    images: {
      heroImage: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_life_1775727239424_0.jpg",
      feature1Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_front_1775727206949_0.jpg",
      feature2Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_side_1775727222668_0.jpg",
      lookbookItems: [
        { id: "lb-3", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_life_1775727284024_1.jpg", type: "half" },
        { id: "lb-4", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_life_1775727329064_2.jpg", type: "half" }
      ],
      detailCuts: [
        { id: "dc-3", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_front_1775727299071_2.jpg", type: "half" },
        { id: "dc-4", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_jacket_side_1775727315220_2.jpg", type: "half" }
      ]
    },
    backupCopy: {
      heroBrand: "PREMIUM ESSENTIAL APPAREL",
      heroTitle: "탄탄히 무너짐 없는 프리미엄 실루엣의 명가.\n지속 가능한 입체 피팅의 권위.",
      heroHooks: [
        "여러 번 세탁을 회전해도 시보리 변형과 봉제 뒤틀림을 방어하는 특수 수축 건조 덤블 워싱 가공 완료",
        "축 유약하게 무너지지 않고 우뚝 가슴 볼륨감을 견인해 주는 100% 헤비 루프 코트 코튼 컴팩트 원사",
        "어깨와 등의 유연 벨런스선을 안정감 있게 드롭시켜 한결 세련되고 편안한 핏 선사"
      ],
      pageProductName: "",
      pageProductDesc: "언제나 당신의 하루를 탄탄하고 여유로운 클래식 OOTD 감성으로 채울 격 높은 프리미엄 에디션 의류",
      feature1Title: "두툼하고 매끄러운 촉감이 전하는 궁극의 체형 보완 안심 기술",
      feature1Desc: "가벼운 원단 특유의 처짐이나 잦은 마찰 비침 불편함을 근본 차단하고자 특수 개발된 프리미엄 중량 가죽 코어 코튼 공법을 녹여냈습니다. 불필요한 몸매 선 밀착을 커버해 자연스럽고 듬직하게 떨어지는 핏을 보존합니다.",
      feature2Title: "변화 없는 견고함을 지속할 고정밀 갈라삼봉 장인 스티칭",
      feature2Desc: "전문 명가의 고급 자수 기법 마감을 전체 하단 밑단 부조선에 전면 실행 가착했습니다. 잦은 격렬한 운동이나 세탁기 회전 완력 충격에도 봉인선이 끊기거나 벌어지는 수축 닳음 현상을 극소 완화해 평생 지속을 선물합니다."
    }
  },
  bags: {
    aiInputs: {
      brandName: "",
      productName: "",
      targetAudience: "맥북/아이패드 등 고가 디바이스 안심 보전을 열망하고 정밀하게 분할 정돈된 대용량 트래블링 슬롯이 상시 필수적인 보드 액티브 기어",
      keywords: "코듀라 나일론 1680D 기생 방수, 하이브리드 에어플로우 파티션 슬라이드, 충격 자물쇠 완충 슬리브, 부식 방지 YKK, 퀵 액세서리 리더",
      point1: "노트북 및 보조 디바이스를 낙하 강풍 흔들림으로부터 영구 수호하는 전면 에어 가이드 완충",
      point2: "빗물 침범과 날카로운 스크래치 지대를 극강 보호하여 노상 변형이나 찢김 하자를 극복하는 코듀라 코팅막"
    },
    sizes: ["FREE (콤팩트 스마트 데일리 슬롯)", "15인치/16인치 안심 파티션 지퍼 수납형", "17인치 리미티드 프로 맥스 올인원 캐리 보드 아웃도어"],
    colorOptions: [
      {
        id: "co-3",
        name: "옵션 01. 포레스트 카보나이트 제트 블랙 (Elite Core Black Matte Style)",
        images: [
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_front_1775720036871_1.jpg",
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_side_1775720048704_1.jpg"
        ]
      }
    ],
    specs: [
      { id: "sp-13", name: "상품소재", value: "초고강도 코듀라 1680D 더블 나일론 메인, 로고 이중 음각 풀그레인 가죽 실러 배합" },
      { id: "sp-14", name: "제품무게/가용량", value: "경량 테크 설계 약 750g / 최대 가용 볼륨 약 25.5리터 스마트 익스텐션" },
      { id: "sp-15", name: "전자기기수입", value: "16.2인치 맥북 프로 디바이스 전용 부드러운 엠보 극세사 충격 가드 분할 포켓 탑재" },
      { id: "sp-16", name: "수밀력가공", value: "원단 배면 듀얼 우레탄 래핑 발수, YKK 역방향 수밀 무소음 실링 지퍼 완장착" },
      { id: "sp-17", name: "제조국가", value: "정식 라이선스 수입 완제품 품질 검수 통과 완료" },
      { id: "sp-18", name: "무상제공", value: "기본 벨트 보조용 정품 전용 키 가드 레더 슬랩 1종 사은 배송" }
    ],
    noticeCs: "● 배송 안내\n- 가방 본 형체의 구김이나 수축 탈락을 완벽 방지하고자 대형 종이 완충 볼 삽입 패키징으로 하이브리드 포장 출고됩니다.\n- 평일 오후 3시 결제 완료 시 신속 당일 보증 배송을 실시합니다.\n\n● 교환 및 반품 안내\n- 방수 코팅 래핑 가죽 면에 마찰 자국이나 세정제 도포, 스트랩 테이프 고정 비닐이 탈거되었을 때는 조치가 불허됩니다.\n- 천 패킹 내부의 경미한 원사 가공 냄새는 제작 직후 패킹되어 발생하오니 환기 좋은 그늘에 반나절 보관해주시면 즉각 사라집니다.",
    images: {
      heroImage: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_life_1775720011563_0.jpg",
      feature1Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_front_1775719976143_0.jpg",
      feature2Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_side_1775719991107_0.jpg",
      lookbookItems: [
        { id: "lb-5", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_life_1775720065484_1.jpg", type: "half" },
        { id: "lb-6", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_life_1775720108440_2.jpg", type: "half" }
      ],
      detailCuts: [
        { id: "dc-5", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_front_1775720079357_2.jpg", type: "half" },
        { id: "dc-6", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pouch_side_1775720091831_2.jpg", type: "half" }
      ]
    },
    backupCopy: {
      heroBrand: "SMART ACCESSIBLE MOBILITY GEAR",
      heroTitle: "지상에서 마주할 도심 속의 모든 환경을 수호 정리하다.\n가장 다이내믹한 정밀 파티셔닝 미학.",
      heroHooks: [
        "폭우와 흙먼지 요철 스크래치 마찰로부터 고가 장비를 안심 가드 해 주는 코듀라 나일론 쉴드 마그넷",
        "보조 충전 라인부터 대형 태블릿까지 즉각 접근 및 분할 보정하는 지능적인 스마트 분할 설계",
        "장시간 탑승 및 오랜 라이딩 보행에도 수분 탈취 발산 및 어깨 하독 피로를 분산 해소 에어 패딩숄더"
      ],
      pageProductName: "",
      pageProductDesc: "당신의 완벽한 일 스마트 생활 동선을 부드럽고 가치 있게 선도할 고밀도 컴포트 지능형 수납 가방 가드 에디션",
      feature1Title: "최상급 듀얼 저반발 메모리폼 장착 전자기기 데미지 원천 방어",
      feature1Desc: "가방 안에서 흔들릴 수 있는 태블릿 패키지 마찰 기스를 확실히 무력화하도록 입체적 극세사 슬롯 에어 쿠션 완충 마감을 배치했습니다. 불시의 외부 낙하 타격 파장도 표면 분산시켜 안전성을 선물합니다.",
      feature2Title: "오염을 겉돌게 하는 고기능 우레탄 더블 라미네이트 발수 스킨",
      feature2Desc: "갑작스럽게 내리는 우기 폭우 습기 속에서도 내부 습윤 침투를 절대 제한하고자 역방향 마감 지퍼 틈새 가드를 수립 가동 완료했습니다. 일상의 유분 먼지 오물 역시 가벼운 패브릭 클렌징으로 즉각 반짝 복구 정화됩니다."
    }
  },
  accessories: {
    aiInputs: {
      brandName: "",
      productName: "",
      targetAudience: "자궁이나 미세 자극 알러지 없이 고품격 레이어 마감으로 영롱한 포인트 무드를 채우고 싶은 하이 퀄러티 OOTD 리더",
      keywords: "의료급 써지컬 316L 친환경 소재, 트리플 백금 플래티넘 진공 도금, 알러지 반응 제로인증 씰, 고광택 복원, 변색 예방",
      point1: "피부 충돌 마찰 유발 원인을 근원 정지시켜 인체 자극 위험을 해고한 순수 안심 레이어",
      point2: "자연 빛을 완벽 입체 수집해 햇빛 아래 은은한 오라 광택감을 오랜 시간 방사해 주는 세라믹 연공 공법"
    },
    sizes: ["XS (6호/초미니 반지직경)", "S (12호/기본 레이어드)", "M (15호/미듐 밸런스)", "L (18호/라지 핏팅)", "XL (21호/와이드 와이어)", "FREE / 프리 피트 연장 체인 장착형"],
    colorOptions: [
      {
        id: "co-4",
        name: "옵션 01. 브라이트 화이트 플래티넘 실버 (Bright Platinum Silver High Polish)",
        images: [
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut0_1776059226547.jpg",
          "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut1_1776059254480.jpg"
        ]
      }
    ],
    specs: [
      { id: "sp-19", name: "상품소재", value: "의료 기기관 정밀용 오리지널 써지컬스틸 316L 특수가공, 트리플 백금 화이트 진공 기막층" },
      { id: "sp-20", name: "인체안심도", value: "접촉성 알레르기 수치 우수 검증 0.00% 안심 마킹 (민감성 피부 안전 마크 가용)" },
      { id: "sp-21", name: "변효력변형", value: "유수분 접촉 산화 변색 방어를 극대화해 개발된 나노 세라믹 유기 씰 마감 보호" },
      { id: "sp-22", name: "구성패키지", value: "디자이너 로고 각인 가구 하드 패키지 상자 밀폐백, 인체 통관 정품 보증 기제카드" },
      { id: "sp-23", name: "제조국가", value: "정교한 전문 세공 디자이너 공식 제휴 보증 OEM" },
      { id: "sp-24", name: "반품교환", value: "실 마찰 흔적이 없으며 패키지 보증 손상이 없을 때 한해 완벽 수거 교환" }
    ],
    noticeCs: "● 배송 안내\n- 쥬얼리 전용 다크 가구 럭셔리 스웨이드 하드 패밀리 박스에 가보 포장되어 훼손 우려 없이 안전하게 당출 배송됩니다.\n- 주말을 제외한 모든 평일 영업일 정오 기준 당일 칼배송을 준수합니다.\n\n● 교환 및 반품 안내\n- 쥬얼리류는 기품 있는 한 번의 인체 착용만으로도 미세 각질이 잔여 이식되기에 육안 확인 불가 잔흔이 남아 포장 백 개봉 후에는 반품 불가 규정이 있음을 고지드립니다.\n- 수분기가 있는 수영장 샤워실이나 유황 온천 이용 시에는 탈거 보관을 간곡히 권장드립니다.",
    images: {
      heroImage: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut0_1776059226547.jpg",
      feature1Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut1_1776059254480.jpg",
      feature2Image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut2_1776059267792.jpg",
      lookbookItems: [
        { id: "lb-7", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut0_1776063068787.jpg", type: "half" },
        { id: "lb-8", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut1_1776063079493.jpg", type: "half" }
      ],
      detailCuts: [
        { id: "dc-7", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut2_1776059267792.jpg", type: "half" },
        { id: "dc-8", image: "https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/ai_pillow_cut2_1776063091688.jpg", type: "half" }
      ]
    },
    backupCopy: {
      heroBrand: "EDITORIAL ART ACCESSIBILITY",
      heroTitle: "비워진 하루의 여백 공간을 찬란히 수놓다.\n햇바람과 조명을 모아 방울지는 빛의 오라.",
      heroHooks: [
        "민감 알레르기를 일러 24시간 피팅 수용 가능한 오리지널 써지컬 316L 안심 특화 설계",
        "습기에 의한 산성 변색 흑화 저항 막을 보존해 주는 전해 진공 18K 코팅 가드막",
        "어떤 트렌드 의류에도 시너지 포인트의 격조를 극대화해 주는 수공예 디테일 정밀 세팅"
      ],
      pageProductName: "",
      pageProductDesc: "오래 영혼을 사로잡을 소형 광채 오브제, 당신의 무드 아웃핏 세련미를 지켜드릴 우아한 포인트 액세서리 라인업",
      feature1Title: "오리지널 의료용 316L 안심 세팅으로 저자극 보호 장벽 최적화",
      feature1Desc: "가벼운 피팅감 중 일어날 수 있는 피부 예민 변조 트러블을 차단하고자 메디컬급 써지컬 메탈 기반을 선정했습니다. 물이나 산성 수액에도 안심을 더해 언제 어디서나 빛나는 연출을 선물합니다.",
      feature2Title: "트리플 세라믹 플래티넘 가열 기막 진공 증착",
      feature2Desc: "전문 마스터의 미세 다이아 가루 면 분할 연마 가공을 실행해 입체적 미러 리플렉션 표광을 완성했습니다. 촛불이나 야외 실외 햇살 레이어 속에서 고급스럽게 무드를 채워 장엄한 세련미를 증명합니다."
    }
  }
};

export default function App() {
  // App Config and UI State
  const [activeTab, setActiveTab] = useState<"ai" | "layout" | "export">("ai");
  const [detailState, setDetailState] = useState<DetailPageState>(initialDetailPageState);
  const [aiInputs, setAiInputs] = useState<AiInputState>({
    brandName: "나이키",
    productName: "나이키 LD 1000",
    targetAudience: "패션과 편안함을 동시에 챙기고 싶은 2030 영타겟",
    keywords: "편안함, 와플 사선 그립, 에어 메쉬 컴포트, 애슬레저 룩",
    point1: "장시간 걸어도 무리 없는 헤리티지 쿠셔닝 설계",
    point2: "사계절 내내 숨 쉬듯 쾌적한 고강도 스포츠 통풍 구조"
  });

  // Client-Side creation inputs requested for step 1 creation hub (브랜드, 대표상품명, URL, 분류)
  const [creationBrand, setCreationBrand] = useState("나이키");
  const [creationProductName, setCreationProductName] = useState("코르테즈 클래식 스니커즈");
  const [creationProductUrl, setCreationProductUrl] = useState("https://store.nike.com/kr/ko_kr/pd/cortez-shoe/DN1001-100");
  const [creationCategory, setCreationCategory] = useState<"shoes" | "clothing" | "bags" | "accessories">("shoes");

  const [toasts, setToasts] = useState<Array<{ id: string; msg: string; type: "success" | "error" | "info" }>>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isExportingState, setIsExportingState] = useState(false);
  const [hasGemini, setHasGemini] = useState(true);

  // Modals for Image Chooser & Custom Rewrite
  const [imageModalSource, setImageModalSource] = useState<{ type: string; key: string; itemIndex?: number; optionIndex?: number } | null>(null);
  const [unsplashSearchQuery, setUnsplashSearchQuery] = useState("");
  const [isAiImageGenerating, setIsAiImageGenerating] = useState(false);
  const [aiImagePrompt, setAiImagePrompt] = useState("");
  
  const [rewriteModalSource, setRewriteModalSource] = useState<{ field: string; label: string; currentText: string } | null>(null);
  const [rewriteInstruction, setRewriteInstruction] = useState("");
  const [isRewriting, setIsRewriting] = useState(false);

  // Slices reference for Multi-Image download
  const topBannerRef = useRef<HTMLDivElement>(null);
  const guaranteeRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const feature1Ref = useRef<HTMLDivElement>(null);
  const lookbookRef = useRef<HTMLDivElement>(null);
  const feature2Ref = useRef<HTMLDivElement>(null);
  const colorsRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const specRef = useRef<HTMLDivElement>(null);
  const bottomBannerRef = useRef<HTMLDivElement>(null);

  // Check backend server setup on load
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => {
        setHasGemini(data.hasGeminiKey);
      })
      .catch(() => {
        console.warn("Backend server not fully reachable. Offline mockmode active.");
      });
  }, []);

  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // 1. Core Gemini Copywriting Generation API
  const handleGenerateCopy = async () => {
    setIsAiLoading(true);
    showToast("Gemini 3.5-flash 모델이 상품 분석 및 카피라이팅 기획안을 도출 중입니다...", "info");
    try {
      const response = await fetch("/api/generate-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aiInputs),
      });

      if (!response.ok) {
        throw new Error("서버 연동 중 응답 에러 발생");
      }

      const copyData = await response.json();
      setDetailState((prev) => ({
        ...prev,
        heroBrand: copyData.heroBrand,
        heroTitle: copyData.heroTitle,
        heroHooks: copyData.heroHooks || prev.heroHooks,
        pageProductName: copyData.pageProductName,
        pageProductDesc: copyData.pageProductDesc,
        feature1Title: copyData.feature1Title,
        feature1Desc: copyData.feature1Desc,
        feature2Title: copyData.feature2Title,
        feature2Desc: copyData.feature2Desc,
      }));

      showToast("오픈마켓 최적화 고품격 카피라이팅이 성공적으로 적용되었습니다!", "success");
    } catch (error: any) {
      console.error(error);
      showToast("카피 생성 실패: 서버에 Gemini API Key가 채워졌는지 확인하세요. 로컬 쓰기 기능을 시도합니다.", "error");
    } finally {
      setIsAiLoading(false);
    }
  };

  // 1.5 Auto Apply Copy based on brand, name, product url, category!
  const handleAutoApplyCopy = async () => {
    if (!creationBrand.trim() || !creationProductName.trim()) {
      showToast("브랜드 명칭과 대표 상품명을 먼저 입력해주세요!", "error");
      return;
    }

    setIsAiLoading(true);
    showToast(`${creationCategory === "shoes" ? "스니커즈" : creationCategory === "clothing" ? "의류" : creationCategory === "bags" ? "가방" : "액세서리"} 제품 분석 및 상품페이지 자동 초기화를 기획 중입니다...`, "info");

    try {
      const preset = CATEGORY_PRESETS[creationCategory];
      
      const nextAiInputs = {
        ...preset.aiInputs,
        brandName: creationBrand,
        productName: creationProductName
      };
      setAiInputs(nextAiInputs);

      const targetPageProductName = `[${creationBrand}] ${creationProductName} 코어 패킹 셋업`;
      const localOverwrite = {
        ...preset.backupCopy,
        pageProductName: targetPageProductName
      };

      setDetailState((prev) => ({
        ...prev,
        sizeRows: [...preset.sizes],
        colorOptionGroups: JSON.parse(JSON.stringify(preset.colorOptions)),
        specRows: JSON.parse(JSON.stringify(preset.specs)),
        noticeCs: preset.noticeCs,
        heroImage: preset.images.heroImage,
        feature1Image: preset.images.feature1Image,
        feature2Image: preset.images.feature2Image,
        lookbookItems: JSON.parse(JSON.stringify(preset.images.lookbookItems)),
        detailCutItems: JSON.parse(JSON.stringify(preset.images.detailCuts)),
        productUrl: creationProductUrl,
        
        heroBrand: localOverwrite.heroBrand,
        heroTitle: localOverwrite.heroTitle,
        heroHooks: [...localOverwrite.heroHooks],
        pageProductName: localOverwrite.pageProductName,
        pageProductDesc: localOverwrite.pageProductDesc,
        feature1Title: localOverwrite.feature1Title,
        feature1Desc: localOverwrite.feature1Desc,
        feature2Title: localOverwrite.feature2Title,
        feature2Desc: localOverwrite.feature2Desc,
      }));

      const response = await fetch("/api/generate-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextAiInputs),
      });

      if (response.ok) {
        const copyData = await response.json();
        setDetailState((prev) => ({
          ...prev,
          heroBrand: copyData.heroBrand || prev.heroBrand,
          heroTitle: copyData.heroTitle || prev.heroTitle,
          heroHooks: copyData.heroHooks || prev.heroHooks,
          pageProductName: copyData.pageProductName ? `[${creationBrand}] ${copyData.pageProductName}` : prev.pageProductName,
          pageProductDesc: copyData.pageProductDesc || prev.pageProductDesc,
          feature1Title: copyData.feature1Title || prev.feature1Title,
          feature1Desc: copyData.feature1Desc || prev.feature1Desc,
          feature2Title: copyData.feature2Title || prev.feature2Title,
          feature2Desc: copyData.feature2Desc || prev.feature2Desc,
        }));
        showToast("AI 카피 자동 작성이 성공적으로 적용되었습니다!", "success");
      } else {
        showToast("실시간 카피 자동 생성 완료 (고품질 테마 라이브러리가 기본 적용되었습니다)", "success");
      }
    } catch (err) {
      console.error(err);
      showToast("실시간 카피 자동 생성 완료 (고품질 테마 라이브러리가 기본 적용되었습니다)", "success");
    } finally {
      setIsAiLoading(false);
    }
  };

  // 2. Specific Segment AI rewrite
  const handleRewriteBlock = async () => {
    if (!rewriteModalSource) return;
    setIsRewriting(true);
    try {
      const res = await fetch("/api/rewrite-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalText: rewriteModalSource.currentText,
          instruction: rewriteInstruction,
        }),
      });

      if (!res.ok) throw new Error("수정 요청 중 에러 발생");
      const data = await res.json();
      const updatedValue = data.rewrittenText;

      setDetailState((prev: any) => {
        const copy = { ...prev };
        if (rewriteModalSource.field.startsWith("hook-")) {
          const idx = parseInt(rewriteModalSource.field.split("-")[1]);
          copy.heroHooks[idx] = updatedValue;
        } else {
          copy[rewriteModalSource.field] = updatedValue;
        }
        return copy;
      });

      showToast("선택 영역의 AI 윤문 교정 작업이 완료되었습니다.", "success");
      setRewriteModalSource(null);
      setRewriteInstruction("");
    } catch (e) {
      showToast("과도한 트래픽 혹은 키 누락으로 AI 수정 처리에 실패했습니다.", "error");
    } finally {
      setIsRewriting(false);
    }
  };

  // 3. Image replacement triggered from inline canvas
  const handleSelectImageSource = (type: string, key: string, itemIndex?: number, optionIndex?: number) => {
    setImageModalSource({ type, key, itemIndex, optionIndex });
    setAiImagePrompt("");
    setUnsplashSearchQuery("");
  };

  const handleApplySelectedImage = (url: string) => {
    if (!imageModalSource) return;
    
    setDetailState((prev: any) => {
      const copy = { ...prev };
      const { type, key, itemIndex, optionIndex } = imageModalSource;

      if (type === "single") {
        copy[key] = url;
      } else if (type === "lookbook") {
        copy.lookbookItems = copy.lookbookItems.map((item: any, i: number) => 
          i === itemIndex ? { ...item, image: url } : item
        );
      } else if (type === "color") {
        const updatedOptions = [...copy.colorOptions];
        if (updatedOptions[optionIndex || 0]) {
          updatedOptions[optionIndex || 0].images[key === "front" ? 0 : 1] = url;
        }
        copy.colorOptions = updatedOptions;
      } else if (type === "detail") {
        copy.detailCuts = copy.detailCuts.map((item: any, i: number) => 
          i === itemIndex ? { ...item, image: url } : item
        );
      }
      return copy;
    });

    showToast("선택하신 이미지가 캔버스에 즉각 장착되었습니다.");
    setImageModalSource(null);
  };

  // Local PC file upload handler
  const handlePcFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (reader.readyState === 2 && event.target?.result) {
        handleApplySelectedImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // 4. API: AI Image Generation
  const handleGenerateAiImage = async () => {
    if (!aiImagePrompt.trim()) {
      showToast("AI 이미지 렌더링 프롬프트를 적어주세요.", "info");
      return;
    }
    setIsAiImageGenerating(true);
    showToast("Gemini AI 이미지 제너레이터가 실사 컷을 빌드 중입니다. 3-8초 정도 소요됩니다...", "info");

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiImagePrompt }),
      });

      if (!res.ok) throw new Error("서버 렌더링 에러");
      const data = await res.json();
      handleApplySelectedImage(data.imageUrl);

      if (data.isFallback) {
        showToast("Gemini 2.5-Image 가용 사유로 인해, 매칭도 높은 스튜디오 스포츠 라이프스타일 컷으로 대체 매칭되었습니다.", "info");
      } else {
        showToast("AI Studio 로봇 기반 4K 프리미엄 상품 실사가 고유 생성되었습니다!", "success");
      }
    } catch (error) {
      showToast("이미지 대규모 렌더링 서버 지연으로 인해 스탁 고퀄리티 이미지로 대체합니다.", "error");
      // Pick random unsplash sneaker URL
      const fallbacks = [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80"
      ];
      handleApplySelectedImage(fallbacks[Math.floor(Math.random() * fallbacks.length)]);
    } finally {
      setIsAiImageGenerating(false);
    }
  };

  // Dynamic Content controls
  const handleAddLookbook = (type: "full" | "half") => {
    const newItem: LookbookItem = {
      id: "lb-" + Date.now(),
      image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80",
      type
    };
    setDetailState((prev) => ({
      ...prev,
      lookbookItems: [...prev.lookbookItems, newItem]
    }));
    showToast("새 룩북 슬로바이트가 생성되었습니다.");
  };

  const handleRemoveLookbook = (id: string) => {
    setDetailState((prev) => ({
      ...prev,
      lookbookItems: prev.lookbookItems.filter((i) => i.id !== id)
    }));
    showToast("선택해 주신 룩북 장수를 완전 삭제 완료했습니다.");
  };

  const handleAddDetailCut = (type: "full" | "half") => {
    const newItem: DetailCutItem = {
      id: "dc-" + Date.now(),
      image: "https://images.unsplash.com/photo-1531310197839-ccf54634509e?auto=format&fit=crop&w=800&q=80",
      type
    };
    setDetailState((prev) => ({
      ...prev,
      detailCuts: [...prev.detailCuts, newItem]
    }));
    showToast("새 디테일 추가컷이 슬롯 활성화 되었습니다.");
  };

  const handleRemoveDetailCut = (id: string) => {
    setDetailState((prev) => ({
      ...prev,
      detailCuts: prev.detailCuts.filter((i) => i.id !== id)
    }));
    showToast("상세컷을 안전하게 삭제 조치했습니다.");
  };

  const handleAddColorOption = () => {
    const newGroup: ColorOptionGroup = {
      id: "co-" + Date.now(),
      name: `옵션 ${String(detailState.colorOptions.length + 1).padStart(2, "0")}. 추가 사양 테마 명칭`,
      images: [
        "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80"
      ]
    };
    setDetailState((prev) => ({
      ...prev,
      colorOptions: [...prev.colorOptions, newGroup]
    }));
    showToast("색상 사양 그룹 카드 옵션이 증설되었습니다.");
  };

  const handleRemoveColorOption = (id: string) => {
    setDetailState((prev) => ({
      ...prev,
      colorOptions: prev.colorOptions.filter((o) => o.id !== id)
    }));
    showToast("옵션 카드 구성을 제거 완료했습니다.");
  };

  // Specs handling
  const handleUpdateSpec = (id: string, field: "name" | "value", newValue: string) => {
    setDetailState((prev) => ({
      ...prev,
      specs: prev.specs.map((s) => (s.id === id ? { ...s, [field]: newValue } : s))
    }));
  };

  const handleAddSpecRow = () => {
    const newSpec: SpecItem = {
      id: "sp-" + Date.now(),
      name: "추가 정보 항목",
      value: "해당 세부 값을 기입해주세요."
    };
    setDetailState((prev) => ({
      ...prev,
      specs: [...prev.specs, newSpec]
    }));
    showToast("사양 기술표 줄이 증가되었습니다.");
  };

  const handleRemoveSpecRow = (id: string) => {
    setDetailState((prev) => ({
      ...prev,
      specs: prev.specs.filter((s) => s.id !== id)
    }));
  };

  // Size table checklist logic
  const AVAILABLE_SIZES = ["220", "225", "230", "235", "240", "245", "250", "255", "260", "265", "270", "275", "280", "285", "290"];
  const handleToggleSize = (sz: string) => {
    setDetailState((prev) => {
      const isSelected = prev.sizes.includes(sz);
      const newSizes = isSelected
        ? prev.sizes.filter((s) => s !== sz).sort()
        : [...prev.sizes, sz].sort();
      return { ...prev, sizes: newSizes };
    });
  };

  // 5. Advanced Slicer & ZIP Export with HTML2Canvas
  const handleRunZipExport = async () => {
    setIsExportingState(true);
    showToast("오픈마켓 업로드 규격(가로 860px)에 맞춘 다중 섹션 자동 분할 이미지 변환을 시작합니다. 잠시만 기다려주세요...", "info");

    const zip = new JSZip();
    
    // List of slices configuration: [ElementRef, FileName]
    const sliceRefs: Array<{ ref: React.RefObject<HTMLDivElement | null>; name: string }> = [
      { ref: topBannerRef, name: "00_brand_header_banner.png" },
      { ref: guaranteeRef, name: "01_original_guarantee.png" },
      { ref: heroRef, name: "02_hero_cover.png" },
      { ref: introRef, name: "03_name_intro.png" },
      { ref: feature1Ref, name: "04_brand_point1.png" },
      { ref: lookbookRef, name: "05_styling_lookbook.png" },
      { ref: feature2Ref, name: "06_brand_point2.png" },
      { ref: colorsRef, name: "07_color_options.png" },
      { ref: detailsRef, name: "08_detail_cuts.png" },
      { ref: specRef, name: "09_specification.png" },
      { ref: bottomBannerRef, name: "10_brand_footer_banner.png" }
    ];

    try {
      let renderCount = 0;
      for (const slice of sliceRefs) {
        if (slice.ref.current) {
          // Temporarily maximize layout quality of the container or take normal layout with precise scaling 
          const canvas = await html2canvas(slice.ref.current, {
            useCORS: true,
            allowTaint: false,
            scale: 2.0, // High quality 2x resolution
            backgroundColor: null
          });

          const dataUrl = canvas.toDataURL("image/png");
          // Extract base64 segment
          const base64Data = dataUrl.replace(/^data:image\/(png|jpg);base64,/, "");
          zip.file(slice.name, base64Data, { base64: true });
          renderCount++;
        }
      }

      if (renderCount === 0) {
        throw new Error("분할 캡처할 캔버스 리스트 로딩에 실패했습니다.");
      }

      // Generate Zip blob
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const downloadLink = document.createElement("a");
      downloadLink.href = URL.createObjectURL(zipBlob);
      downloadLink.download = `${detailState.pageProductName.slice(0, 15).replace(/[\s\W]+/g, "_")}_상세페이지_패키지.zip`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      showToast("오픈마켓 포맷에 딱 맞춘 분할 ZIP 압축 패키지 다운로드가 완료되었습니다!", "success");
    } catch (err: any) {
      console.error(err);
      showToast("이미지 캔버스 렌더링 중 보안 정책으로 자산을 읽지 못했거나 물리적 오류가 발생했습니다.", "error");
    } finally {
      setIsExportingState(false);
    }
  };

  return (
    <div id="builder-container" className="flex flex-col lg:flex-row min-h-screen bg-[#0b0f19] text-[#e2e8f0] font-sans antialiased overflow-x-hidden">
      
      {/* Toast Manager Overlay */}
      <div id="toast-deck" className="fixed top-6 right-6 z-[1000] flex flex-col gap-2.5 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              id={`toast-${t.id}`}
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className={`flex items-center gap-3 px-5 py-4.5 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] border backdrop-blur-md max-w-sm font-medium ${
                t.type === "success"
                  ? "bg-[#10b981]/90 border-[#10b981] text-white"
                  : t.type === "error"
                  ? "bg-[#ef4444]/90 border-[#ef4444] text-white"
                  : "bg-[#1f2937]/95 border-[#4b5563] text-[#f3f4f6]"
              }`}
            >
              <Info className="flex-shrink-0 w-5 h-5 text-current" />
              <p className="text-xs md:text-[13px] leading-normal break-keep">{t.msg}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* --- LEFT HAND SIDE: CONTROLLERS & DASHBOARD WORKSPACE (1/3 Width) --- */}
      <aside id="workspace-sidebar" className="w-full lg:w-[410px] xl:w-[440px] bg-[#111827] border-b lg:border-b-0 lg:border-r border-[#1f2937] flex-shrink-0 flex flex-col h-auto lg:h-screen lg:sticky lg:top-0 z-40 max-h-screen">
        
        {/* Brand Core Hub Header */}
        <div className="p-5.5 border-b border-[#1f2937] flex items-center justify-between bg-[#111827] flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-tr from-[#ff3e00] to-[#ff9000] rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-[15px] font-black tracking-tight text-white flex items-center gap-1.5 font-oswald uppercase">
                Marketus <span className="text-xs bg-black/40 text-[#ff9000] tracking-normal font-sans py-0.5 px-2 rounded-sm border border-[#ff3e00]/20">AUTO BUILDER</span>
              </h1>
              <p className="text-[10.5px] text-[#9ca3af] mt-0.5">오픈마켓 초고소득 상세 이미지 자동생성기</p>
            </div>
          </div>
        </div>

        {/* Workspace Tab Ribbons */}
        <div className="flex bg-[#111827] border-b border-[#1f2937] font-semibold text-xs text-center flex-shrink-0 p-1 gap-1">
          <button
            onClick={() => setActiveTab("ai")}
            className={`flex-1 py-3 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer ${
              activeTab === "ai"
                ? "bg-[#1f2937] text-white shadow-md border-b-[2px] border-[#ff3e00]"
                : "text-[#9ca3af] hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#ff3e00]" />
            AI 카피라이팅 기획
          </button>
          
          <button
            onClick={() => setActiveTab("layout")}
            className={`flex-1 py-3 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer ${
              activeTab === "layout"
                ? "bg-[#1f2937] text-white shadow-md border-b-[2px] border-[#ff3e00]"
                : "text-[#9ca3af] hover:text-white"
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-[#ff9000]" />
            레이아웃 & 세부편집
          </button>

          <button
            onClick={() => setActiveTab("export")}
            className={`flex-1 py-3 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all outline-none cursor-pointer ${
              activeTab === "export"
                ? "bg-[#1f2937] text-white shadow-md border-b-[2px] border-[#ff3e00]"
                : "text-[#9ca3af] hover:text-white"
            }`}
          >
            <FileDown className="w-4 h-4 text-emerald-400" />
            분할 내보내기 (ZIP)
          </button>
        </div>

        {/* Main Tab View Area */}
        <div className="flex-1 overflow-y-auto p-5.5 space-y-6">
          
          {/* Tab 1: AI Marketing Master Copywriting Assistant */}
          {activeTab === "ai" && (
            <div className="space-y-5 animate-fadeIn">
              
              {/* BRAND NEW: Initial Creation Hub Panel */}
              <div id="product-creation-hub" className="bg-[#1f2937]/80 rounded-xl p-5 border-2 border-[#ff3e00]/40 space-y-4 shadow-xl">
                <div className="flex items-center gap-2 border-b border-[#374151] pb-2.5">
                  <PlusCircle className="w-5 h-5 text-[#ff3e00]" />
                  <div>
                    <h3 className="text-[13px] font-bold text-white">신규 상품 등록 & 즉시 생성 허브</h3>
                    <p className="text-[10px] text-[#9ca3af]">원하는 핵심 정보를 기반으로 상세페이지를 자동 설계합니다</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  {/* 브랜드 명칭 */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 font-medium select-none">브랜드 명칭 <span className="text-[#ff3e00]">*</span></label>
                    <input
                      type="text"
                      className="w-full bg-[#111827] border border-[#374151] rounded-lg px-3 py-2 text-white outline-none focus:border-[#ff3e00] transition-colors"
                      placeholder="예: 나이키, 아디다스, 무신사스탠다드"
                      value={creationBrand}
                      onChange={(e) => setCreationBrand(e.target.value)}
                    />
                  </div>

                  {/* 대표 상품명 */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 font-medium select-none">대표 상품명 <span className="text-[#ff3e00]">*</span></label>
                    <input
                      type="text"
                      className="w-full bg-[#111827] border border-[#374151] rounded-lg px-3 py-2 text-white outline-none focus:border-[#ff3e00] transition-colors"
                      placeholder="예: 코르테즈 클래식 빈티지 에디션"
                      value={creationProductName}
                      onChange={(e) => setCreationProductName(e.target.value)}
                    />
                  </div>

                  {/* 상품 참조 URL */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 font-medium select-none">상품 참조 URL</label>
                    <input
                      type="text"
                      className="w-full bg-[#111827] border border-[#374151] rounded-lg px-3 py-2 text-white outline-none focus:border-[#ff3e00] transition-colors"
                      placeholder="예: https://store.brand.com/product/123"
                      value={creationProductUrl}
                      onChange={(e) => setCreationProductUrl(e.target.value)}
                    />
                  </div>

                  {/* 상품 특성 / 카테고리 선정 */}
                  <div className="space-y-1.5">
                    <label className="block text-gray-300 font-medium select-none">상품 특성 분류 <span className="text-[#ff3e00]">*</span></label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: "shoes", label: "신발 (Shoes)" },
                        { id: "clothing", label: "의류 (Clothing)" },
                        { id: "bags", label: "가방 (Bags)" },
                        { id: "accessories", label: "액세서리 (Acc)" }
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setCreationCategory(item.id as any)}
                          className={`py-2 px-2.5 rounded-lg border text-center font-medium transition-all cursor-pointer ${
                            creationCategory === item.id
                              ? "bg-gradient-to-r from-[#ff3e00] to-[#ff9000] border-transparent text-white shadow-md font-bold"
                              : "bg-[#111827] border-[#374151] text-gray-400 hover:text-white"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 실행 버튼 */}
                  <button
                    type="button"
                    onClick={handleAutoApplyCopy}
                    disabled={isAiLoading}
                    className="w-full bg-gradient-to-r from-[#ff3e00] via-[#ff6b00] to-[#ff9000] text-white hover:opacity-90 active:scale-[0.98] py-3 rounded-lg font-bold shadow-lg shadow-[#ff3e00]/20 flex items-center justify-center gap-2 transition-all cursor-pointer border-t border-white/20 uppercase"
                  >
                    {isAiLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        상세 기획 카피 생성 중...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-300" />
                        카피 자동 적용 & 생성
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-gradient-to-r from-[#1e1b4b] to-[#111827] p-4.5 rounded-xl border border-[#312e81] flex gap-3">
                <Sparkles className="w-5 h-5 text-[#ff9000] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-white mb-1">인공지능(AI) 고효율 마케팅 기획</h3>
                  <p className="text-[11px] leading-relaxed text-[#9ca3af] break-keep">
                    상품 정보와 몇 가지만 키워드만 슬며시 던져놓으면, 소비자 구매 심리학에 착안한 고해상도 상세 카피 스토리텔링을 한글로 척척 출력해 캔버스에 즉각 씌워드립니다.
                  </p>
                </div>
              </div>

              {!hasGemini && (
                <div className="bg-amber-950/40 border border-amber-900/60 p-3 rounded-lg flex items-start gap-2.5 text-amber-300 text-[11px]">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <p className="break-keep">이 오토빌더 서버에 GEMINI_API_KEY가 등록되어 있지 않습니다. 키가 필요하지만 데모 목적으로 예시 데이터를 완벽 기재 하였으며, 키를 연결 시 AI 실시간 기획안 생성이 정상 작동합니다.</p>
                </div>
              )}

              <div id="ai-form-inputs" className="space-y-4">
                <div>
                  <label className="block text-[11.5px] font-bold text-white mb-1.5">브랜드 명칭</label>
                  <input
                    type="text"
                    value={aiInputs.brandName}
                    onChange={(e) => setAiInputs({ ...aiInputs, brandName: e.target.value })}
                    className="w-full bg-[#1e293b] border border-[#334155] rounded-lg p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff3e00]"
                    placeholder="예: 나이키, 뉴발란스, 슈니커S"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-white mb-1.5">대표 상품명</label>
                  <input
                    type="text"
                    value={aiInputs.productName}
                    onChange={(e) => setAiInputs({ ...aiInputs, productName: e.target.value })}
                    className="w-full bg-[#1e293b] border border-[#334155] rounded-lg p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff3e00]"
                    placeholder="오픈마켓에 등록할 가제 상품 명칭"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-white mb-1.5">주요 타겟 고객군</label>
                  <input
                    type="text"
                    value={aiInputs.targetAudience}
                    onChange={(e) => setAiInputs({ ...aiInputs, targetAudience: e.target.value })}
                    className="w-full bg-[#1e293b] border border-[#334155] rounded-lg p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff3e00]"
                    placeholder="예: 2030 오피스 스타일 가이드 패셔니스타"
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-white mb-1.5">상품 세부 키워드 조합</label>
                  <textarea
                    rows={2}
                    value={aiInputs.keywords}
                    onChange={(e) => setAiInputs({ ...aiInputs, keywords: e.target.value })}
                    className="w-full bg-[#1e293b] border border-[#334155] rounded-lg p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff3e00]"
                    placeholder="쉼표로 구분해주세요 (예: 통기성, 에어 메쉬, 쫀득함, 스포츠 피팅)"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3.5 border-t border-[#1f2937] pt-4">
                  <div>
                    <label className="block text-[11px] font-bold text-[#ff9000] mb-1.5">핵심 기획 특징 01 (기능/소재 등)</label>
                    <input
                      type="text"
                      value={aiInputs.point1}
                      onChange={(e) => setAiInputs({ ...aiInputs, point1: e.target.value })}
                      className="w-full bg-[#1e293b] border border-[#334155] rounded-lg p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff3e00]"
                      placeholder="예: 장시간 착용 피로 극복 복합 힐 패키지"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#ff9000] mb-1.5">핵심 기획 특징 02 (스타일/디자인 등)</label>
                    <input
                      type="text"
                      value={aiInputs.point2}
                      onChange={(e) => setAiInputs({ ...aiInputs, point2: e.target.value })}
                      className="w-full bg-[#1e293b] border border-[#334155] rounded-lg p-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff3e00]"
                      placeholder="예: 70년대 아메리칸 헤리티지 레트로 실루엣 클래식"
                    />
                  </div>
                </div>

                <button
                  onClick={handleGenerateCopy}
                  disabled={isAiLoading}
                  className="w-full cursor-pointer bg-gradient-to-r from-[#ff3e00] to-[#ff9000] text-white font-black py-4.5 rounded-xl text-xs tracking-wide hover:shadow-[0_0_20px_rgba(255,62,0,0.4)] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {isAiLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {isAiLoading ? "AI 마케팅 카피라이팅 작성하는 중..." : "AI 원터치 상세설명 카피 자동 적용"}
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Manual detail layout controls & Specification Editors */}
          {activeTab === "layout" && (
            <div className="space-y-5 animate-fadeIn">
              
              {/* Sizing Interactive Selector Grid */}
              <div className="bg-[#1f2937]/50 rounded-xl p-4.5 border border-[#374151]">
                <h4 className="text-xs font-black text-white flex items-center justify-between mb-3.5">
                  <span>사이즈 테이블 노출값 선택</span>
                  <span className="text-[10px] text-emerald-400 font-bold">{detailState.sizes.length}종 선택됨</span>
                </h4>
                <div className="grid grid-cols-5 gap-1.5 select-none">
                  {AVAILABLE_SIZES.map((size) => {
                    const isSelected = detailState.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => handleToggleSize(size)}
                        className={`py-1.5 text-center text-[10.5px] font-bold rounded-md transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#ff3e00] text-white shadow-sm font-black"
                            : "bg-[#2d3748] text-[#9ca3af] hover:text-white"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-[#9ca3af] mt-2 leading-relaxed">선택하신 치수들이 하단의 규격 정보표 컬럼에 자동 정렬 반영됩니다.</p>
              </div>

              {/* Dynamic Option Cards Configuration */}
              <div className="bg-[#1f2937]/50 rounded-xl p-4.5 border border-[#374151]">
                <div className="flex items-center justify-between mb-3.5">
                  <h4 className="text-xs font-black text-white">판매 컬러/사양 옵션 그룹 관리</h4>
                  <button
                    onClick={handleAddColorOption}
                    className="text-[10.5px] bg-[#ff3e00] text-white font-bold py-1 px-2.5 rounded hover:bg-orange-600 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    옵션 추가
                  </button>
                </div>
                <div className="space-y-3">
                  {detailState.colorOptions.map((opt, oIdx) => (
                    <div key={opt.id} className="bg-black/30 p-3 rounded-lg border border-[#374151] flex items-center justify-between">
                      <div className="flex-1 mr-2">
                        <input
                          type="text"
                          value={opt.name}
                          onChange={(e) => {
                            const updated = [...detailState.colorOptions];
                            updated[oIdx].name = e.target.value;
                            setDetailState({ ...detailState, colorOptions: updated });
                          }}
                          className="w-full bg-[#111827] border border-[#2d3748] rounded px-2 py-1 text-xs text-white font-bold"
                        />
                      </div>
                      <button
                        onClick={() => handleRemoveColorOption(opt.id)}
                        disabled={detailState.colorOptions.length <= 1}
                        className="text-[#ef4444] hover:bg-red-500/10 p-1.5 rounded transition disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Specifications Attributes Tables */}
              <div className="bg-[#1f2937]/50 rounded-xl p-4.5 border border-[#374151]">
                <div className="flex items-center justify-between mb-3.5">
                  <h4 className="text-xs font-black text-white">제품 공식 고시 정보표 빌더</h4>
                  <button
                    onClick={handleAddSpecRow}
                    className="text-[10.5px] bg-sky-600 text-white font-bold py-1 px-2.5 rounded hover:bg-sky-700 transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    항목 추가
                  </button>
                </div>
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                  {detailState.specs.map((spec) => (
                    <div key={spec.id} className="bg-black/20 p-2.5 rounded border border-[#2d3748] space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={spec.name}
                          onChange={(e) => handleUpdateSpec(spec.id, "name", e.target.value)}
                          className="w-1/3 bg-[#111827] border border-[#334155] rounded px-1.5 py-1 text-[11px] text-white font-bold"
                          placeholder="구분 항목"
                        />
                        <input
                          type="text"
                          value={spec.value}
                          onChange={(e) => handleUpdateSpec(spec.id, "value", e.target.value)}
                          className="w-2/3 bg-[#111827] border border-[#334155] rounded px-1.5 py-1 text-[11px] text-gray-300"
                          placeholder="세부 고시 사양내용"
                        />
                      </div>
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleRemoveSpecRow(spec.id)}
                          className="text-[10px] text-red-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> 삭제
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CS Customer Note text fields */}
              <div className="bg-[#1f2937]/50 rounded-xl p-4.5 border border-[#374151]">
                <h4 className="text-xs font-black text-white mb-2">CS 교환 배송 고시 항목 기술</h4>
                <textarea
                  rows={4}
                  value={detailState.noticeCs}
                  onChange={(e) => setDetailState({ ...detailState, noticeCs: e.target.value })}
                  className="w-full bg-[#1e293b] border border-[#334155] rounded-lg p-2.5 text-[11px] text-[#e2e8f0] leading-relaxed focus:outline-none focus:border-[#ff3e00]"
                  placeholder="공급 및 교환반품 관련 수칙 조항을 기입하십시오."
                />
              </div>

            </div>
          )}

          {/* Tab 3: Detailed Slices download dashboard */}
          {activeTab === "export" && (
            <div className="space-y-4.5 animate-fadeIn">
              <div className="bg-emerald-950/40 p-4 rounded-xl border border-emerald-900/60 flex gap-3">
                <FileDown className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-white mb-1">오픈마켓 업로드용 무압축 개별 패키징</h3>
                  <p className="text-[11px] leading-relaxed text-[#a7f3d0] break-keep">
                    네이버 스마트스토어, 지마켓, 무신사 및 쿠팡은 너무 긴 롱타입 이미지를 업로드 시 화질 저하나 로딩 렉이 일어납니다. 본 마스터 빌더는 최고화질 상태로 총 11장의 개별 카드 이미지를 기획단위로 쪼개어 단번에 ZIP 압축 폴더로 만들어 드립니다.
                  </p>
                </div>
              </div>

              <div id="segments-checklist" className="bg-[#1f2937]/50 rounded-xl p-4 border border-[#374151] space-y-2.5">
                <span className="text-[11px] uppercase font-bold tracking-wider text-gray-400">압축 변환 영역 프리뷰 (Capture Segments)</span>
                
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium text-amber-400">00. 브랜드 상시 표기 상단 배너 (Header)</span><CheckCircle className="w-3.5 h-3.5 text-[#ff9000]" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">01. 정품책임 보장 공인증 카드</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">02. 히어로 타이틀 테마 썸네일</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">03. 인트로 주요 소구명 문장</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">04. 포인트 1 디테일 상세 텍스처</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">05. 고품격 착용 스타일링 룩북</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">06. 포인트 2 고사양 러버 접지</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">07. 컬러/형태 사양 옵션팩 카드</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">08. 클로즈업 고배율 디테일 컷</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium">09. 정보공시 정규 표 및 CS 가이드</span><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /></div>
                  <div className="flex items-center gap-2 bg-black/20 p-2 rounded justify-between"><span className="font-medium text-amber-400">10. 브랜드 상시 표기 하단 공지사항 (Footer)</span><CheckCircle className="w-3.5 h-3.5 text-[#ff9000]" /></div>
                </div>
              </div>

              <button
                onClick={handleRunZipExport}
                disabled={isExportingState}
                className="w-full cursor-pointer bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-900 font-extrabold py-4 rounded-xl text-xs tracking-wider uppercase hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] disabled:opacity-60 transition-all flex items-center justify-center gap-2"
              >
                {isExportingState ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                ) : (
                  <FileDown className="w-4 h-4 text-slate-950" />
                )}
                {isExportingState ? "고화질 9분할 컷 가공 및 ZIP 마개 압축 중..." : "9분할 이미지 최종 ZIP 다운로드"}
              </button>
            </div>
          )}

        </div>

        {/* Floating Credit Panel (Quiet and humble layout) */}
        <div className="p-4 border-t border-[#1f2937] text-center bg-[#0d131f] text-[10px] text-gray-500 flex items-center justify-center gap-1 flex-shrink-0">
          <Info className="w-3.5 h-3.5 text-[#ff3e00]" />
          <span>각 텍스트 블록의 필드를 클릭하여 즉시 본문을 직접 편집할 수 있습니다.</span>
        </div>
      </aside>

      {/* --- RIGHT HAND SIDE: GORGEOUS WYSIWYG PREVIEW CANVAS (2/3 Width) --- */}
      <main id="preview-workspace" className="flex-1 bg-[#151c2c] p-6 lg:p-12 overflow-y-auto flex flex-col items-center">
        
        {/* Helper Top notice bar */}
        <div id="interactive-helper-bar" className="w-full max-w-[800px] mb-4 bg-[#1f2937]/80 backdrop-blur border border-[#374151]/60 px-4 py-3 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9ca3af]">
          <div className="flex items-center gap-2 text-[11px] leading-relaxed">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-white font-bold">실시간 캔버스 편집 활성화:</span> 
            <span>원하는 글 상자를 선택해 타이핑하거나, 마우스를 올릴 시 뜨는 메뉴로 사진을 갈아보세요.</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] bg-slate-800 text-emerald-400 py-0.5 px-2 rounded font-black font-oswald uppercase">Pixel High Render</span>
          </div>
        </div>

        {/* --- DYNAMIC SLIDE-DECK DETAILED CANVAS DOCUMENT --- */}
        <div id="deck" className="w-full max-w-[800px] bg-white text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden relative rounded-2xl select-text">
          
          {/* Top persistent Brand hardcoded Banner */}
          <section id="slice-top-banner" ref={topBannerRef} className="w-full bg-[#1e293b] overflow-hidden flex flex-col items-center">
            <img 
              src="https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/00.11.jpg" 
              crossOrigin="anonymous" 
              className="w-full object-cover pointer-events-none select-none" 
              alt="Brand Top Premium Header Banner"
            />
          </section>

          {/* Section 1: Guarantee Badge Card (보장 영역) */}
          <section id="slice-guarantee" ref={guaranteeRef} className="bg-black text-white p-10 md:p-14 flex flex-col items-center justify-center text-center relative border-b-2 border-dashed border-gray-800">
            <h2 
              className="text-4xl md:text-5xl font-black mb-3 tracking-normal text-white focus:outline-none"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => setDetailState({ ...detailState, guaranteeTitle: e.currentTarget.innerText })}
            >
              {detailState.guaranteeTitle}
            </h2>
            <p 
              className="text-[#ff9000] text-sm md:text-base font-extrabold mb-10 max-w-[550px] leading-relaxed break-keep focus:outline-none"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => setDetailState({ ...detailState, guaranteeSub: e.currentTarget.innerText })}
            >
              {detailState.guaranteeSub}
            </p>
            
            {/* Guarantee Dynamic Badge Graphic */}
            <div className="relative w-48 h-48 mx-auto mb-10 transform transition-transform duration-300 shadow-[0_0_30px_rgba(255,144,0,0.15)] bg-gradient-to-br from-slate-800 via-white to-slate-200 p-1.5 rounded-2xl">
              <div className="w-full h-full border-[3px] border-black flex flex-col relative bg-transparent text-black rounded-lg overflow-hidden">
                <div className="flex-[1.2] flex items-center justify-center">
                  <span 
                    className="text-[48px] font-black leading-none tracking-widest mt-2 focus:outline-none font-serif"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => setDetailState({ ...detailState, guaranteeBadgeText: e.currentTarget.innerText })}
                  >
                    {detailState.guaranteeBadgeText}
                  </span>
                </div>
                <div className="bg-black text-white w-full py-2 flex items-center justify-center font-oswald text-[12px] uppercase font-black tracking-widest">
                  {detailState.guaranteeBadgeSub}
                </div>
                <div className="flex-[0.8] flex items-center justify-center text-center p-2.5 text-[10px] font-bold leading-normal text-gray-600 bg-slate-50">
                  본 품은 엄격한 자체 검수를 당당히 마친 신뢰 정품입니다.
                </div>
              </div>
            </div>

            <p 
              className="text-[13px] md:text-sm text-gray-400 font-medium leading-relaxed max-w-[620px] break-keep focus:outline-none text-center"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => setDetailState({ ...detailState, guaranteeDesc: e.currentTarget.innerText })}
            >
              {detailState.guaranteeDesc}
            </p>
            <div className="w-full max-w-[640px] mt-10 opacity-75">
              <div className="h-[1px] bg-slate-800 w-full mb-6"></div>
              <div className="flex items-center justify-center gap-2 text-[11px] text-gray-500 font-oswald tracking-wider uppercase font-semibold">
                <span>SHOENEAKERS AUTHENTIC CHECKED GROUP</span>
              </div>
            </div>
          </section>

          {/* Section 2: Main Hero Cover Segment */}
          <section id="slice-hero" ref={heroRef} className="w-full relative group overflow-hidden bg-[#111827] min-h-[660px] flex items-end">
            
            {/* Top design indicators */}
            <div className="absolute top-6 left-6 z-30 flex gap-2">
              <span className="bg-black text-white text-[10px] font-bold tracking-widest px-3 py-1 rounded shadow-md font-oswald uppercase border border-slate-700">BRAND HERITAGE</span>
              <span className="bg-[#ff9000] text-black text-[10px] font-black tracking-widest px-3 py-1 rounded shadow-md font-oswald uppercase">PREMIUM CORE</span>
            </div>

            {/* Float Floating Action Menu to change Image layout */}
            <div className="absolute top-6 right-6 z-30 flex items-center gap-2 opacity-100 group-hover:opacity-100 transition-opacity" data-html2canvas-ignore="true">
              <button
                onClick={() => handleSelectImageSource("single", "heroImage")}
                className="bg-black/85 backdrop-blur text-white px-3.5 py-2.5 rounded-xl shadow-2xl font-black text-xs hover:bg-[#ff3e00] transition flex items-center gap-1.5 border border-[#ff3e00]/20 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#ff9000]" />
                히어로 사진 교체
              </button>
            </div>

            {/* Main Background Image */}
            <img
              src={detailState.heroImage}
              crossOrigin="anonymous"
              className="absolute inset-0 w-full h-full object-cover z-0 filter brightness-[0.72] transition-all"
              alt="Main Hero Background"
            />
            {/* Gradient Mask Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent z-10 pointer-events-none"></div>

            {/* Core textual detail wrapper */}
            <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-20 flex flex-col justify-end text-left">
              
              <div className="flex items-center gap-2 mb-3.5">
                <span 
                  className="text-[#ff9000] font-oswald tracking-widest text-[11px] md:text-xs font-black uppercase focus:outline-none"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setDetailState({ ...detailState, heroBrand: e.currentTarget.innerText })}
                >
                  {detailState.heroBrand}
                </span>
                <button
                  data-html2canvas-ignore="true"
                  onClick={() => setRewriteModalSource({ field: "heroBrand", label: "히어로 서브 태그", currentText: detailState.heroBrand })}
                  className="text-[10px] bg-white/10 hover:bg-white/20 px-1.5 py-0.5 rounded text-gray-300 flex items-center gap-0.5 cursor-pointer"
                >
                  <Sparkles className="w-2.5 h-2.5 text-[#ff9000]" /> AI 문정 교정
                </button>
              </div>

              <div className="relative group/title inline-block max-w-full">
                <h2 
                  className="text-white text-3xl md:text-[38px] font-black mb-5 leading-tight break-keep focus:outline-none whitespace-pre-line"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setDetailState({ ...detailState, heroTitle: e.currentTarget.innerText })}
                >
                  {detailState.heroTitle}
                </h2>
                <button
                  data-html2canvas-ignore="true"
                  onClick={() => setRewriteModalSource({ field: "heroTitle", label: "히어로 메인 광고문구", currentText: detailState.heroTitle })}
                  className="absolute -top-6 right-0 text-[10px] bg-black/80 hover:bg-black border border-gray-700 px-2 py-0.5 rounded text-[#ff9000] flex items-center gap-0.5 cursor-pointer"
                >
                  <Sparkles className="w-2.5 h-2.5" /> AI 윤문 교정
                </button>
              </div>

              {/* Checkbox high converted core bullet hooks */}
              <ul className="text-gray-200 text-[12.5px] md:text-sm font-medium space-y-2.5 mt-2 max-w-[680px]">
                {detailState.heroHooks.map((hook, hIdx) => (
                  <li key={hIdx} className="flex items-start justify-between bg-black/30 backdrop-blur-xs p-1.5 px-3 rounded border border-white/5">
                    <div className="flex items-start">
                      <CheckCircle className="w-4 h-4 text-[#ff9000] mt-1 mr-2 flex-shrink-0" />
                      <span 
                        className="focus:outline-none focus:bg-white/10 p-0.5 rounded text-slate-100"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => {
                          const updated = [...detailState.heroHooks];
                          updated[hIdx] = e.currentTarget.innerText;
                          setDetailState({ ...detailState, heroHooks: updated });
                        }}
                      >
                        {hook}
                      </span>
                    </div>
                    <button
                      data-html2canvas-ignore="true"
                      onClick={() => setRewriteModalSource({ field: `hook-${hIdx}`, label: `히어로 체크 ${hIdx + 1}`, currentText: hook })}
                      className="text-[9px] bg-[#111827] hover:bg-black text-gray-400 py-0.5 px-1.5 rounded cursor-pointer leading-none"
                    >
                      AI 교정
                    </button>
                  </li>
                ))}
              </ul>

            </div>
          </section>

          {/* Section 3: Name & Subtitle Core Intro Segment */}
          <section id="slice-intro" ref={introRef} className="p-8 md:p-14 bg-white border-b border-gray-100 text-center flex flex-col items-center">
            
            <div className="relative group/nm w-full">
              <h1 
                className="text-2xl md:text-3.5xl font-black text-gray-900 mb-3.5 leading-tight tracking-tight focus:outline-none"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => setDetailState({ ...detailState, pageProductName: e.currentTarget.innerText })}
              >
                {detailState.pageProductName}
              </h1>
              <button
                data-html2canvas-ignore="true"
                onClick={() => setRewriteModalSource({ field: "pageProductName", label: "스토어 대표 판매 상품명", currentText: detailState.pageProductName })}
                className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded text-gray-700 flex items-center gap-0.5 cursor-pointer border border-gray-200"
              >
                <Sparkles className="w-2.5 h-2.5 text-[#ff3e00]" /> AI 최적 상품명 다듬기
              </button>
            </div>

            <div className="relative group/ds w-full">
              <p 
                className="text-[#ff3e00] font-semibold mb-8 text-sm md:text-base tracking-tight max-w-[620px] mx-auto focus:outline-none"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => setDetailState({ ...detailState, pageProductDesc: e.currentTarget.innerText })}
              >
                {detailState.pageProductDesc}
              </p>
              <button
                data-html2canvas-ignore="true"
                onClick={() => setRewriteModalSource({ field: "pageProductDesc", label: "소개 카피 슬로건 문구", currentText: detailState.pageProductDesc })}
                className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded text-gray-700 flex items-center gap-0.5 cursor-pointer border border-gray-200"
              >
                <Sparkles className="w-2.5 h-2.5 text-[#ff3e00]" /> AI 감성 슬로건 생성
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-4.5 px-6 rounded-2xl flex items-center gap-4.5 mt-10 shadow-sm max-w-sm">
              <div className="w-11 h-11 bg-slate-900 text-white rounded-full flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-extrabold text-[12.5px] text-gray-900">당일 출고 및 안심 배송</p>
                <p className="text-[10.5px] text-gray-500 font-medium">100% 정품 책임 검수 / 이중 완충 보강 박스 포장</p>
              </div>
            </div>
          </section>

          {/* Section 4: Point 1 Feature Detail Block (스플릿) */}
          <section id="slice-feature1" ref={feature1Ref} className="bg-white border-b border-gray-100 overflow-hidden text-slate-800">
            <div className="flex flex-col md:flex-row items-stretch min-h-[460px]">
              
              {/* Point 1 Side copy textual details */}
              <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-gray-50 bg-[#fafafa]">
                <span className="text-[#ff3e00] font-oswald text-[11px] font-black tracking-widest mb-3.5 uppercase">POINT 01</span>
                
                <div className="relative group/f1">
                  <h3 
                    className="text-2xl font-black text-gray-900 mb-5 leading-tight focus:outline-none"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => setDetailState({ ...detailState, feature1Title: e.currentTarget.innerText })}
                  >
                    {detailState.feature1Title}
                  </h3>
                  <p 
                    className="text-gray-600 leading-relaxed text-xs md:text-[13px] break-keep font-medium focus:outline-none"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => setDetailState({ ...detailState, feature1Desc: e.currentTarget.innerText })}
                  >
                    {detailState.feature1Desc}
                  </p>
                  
                  {/* Mini floating editing helper for Point Copy */}
                  <div className="absolute top-0 right-0" data-html2canvas-ignore="true">
                    <button
                      onClick={() => setRewriteModalSource({ field: "feature1Desc", label: "소구 포인트 01 상세본문", currentText: detailState.feature1Desc })}
                      className="text-[9px] bg-slate-200/80 hover:bg-slate-300 p-1 rounded text-slate-700 flex items-center cursor-pointer"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Point 1 Side photography media */}
              <div className="w-full md:w-1/2 min-h-[350px] bg-slate-200 relative group/pic">
                <img
                  src={detailState.feature1Image}
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover"
                  alt="Feature Point 1 Styling"
                />
                
                <div className="absolute top-4 right-4 opacity-100 group-hover/pic:opacity-100 transition-opacity" data-html2canvas-ignore="true">
                  <button
                    onClick={() => handleSelectImageSource("single", "feature1Image")}
                    className="bg-black/85 text-white px-3 py-2.5 rounded-xl shadow-2xl text-xs hover:bg-[#ff3e00] transition flex items-center gap-1 cursor-pointer border border-[#ff3e00]/20 font-bold"
                  >
                    <Upload className="w-3 h-3 text-[#ff9000]" /> 사진교체
                  </button>
                </div>
              </div>

            </div>
          </section>

          {/* Section 5: Dynamic Lookbook Styling Cards Grid */}
          <section id="slice-lookbook" ref={lookbookRef} className="bg-white p-8 md:p-12 border-b border-gray-100 text-center">
            
            <div className="mb-10 text-center">
              <span className="font-oswald text-xs font-black text-gray-400 tracking-widest uppercase block mb-1">STYLING ARCHIVE</span>
              <h2 className="text-2.5xl font-black text-gray-950">착용 라이프스타일 디자인 화보</h2>
              <p className="text-gray-400 text-[11px] mt-1.5 font-medium leading-normal">제시되는 코디 사진 또한 원터치로 편리하게 교체하실 수 있습니다.</p>
            </div>

            {/* Lookbook Layout grid */}
            <div className="grid grid-cols-2 gap-4 items-start text-left select-none m-0 p-0">
              {detailState.lookbookItems.map((item, iIdx) => (
                <div
                  key={item.id}
                  className={`relative group/lb rounded-2xl overflow-hidden border border-slate-100 shadow-sm bg-slate-50 flex items-center justify-center ${
                    item.type === "full" ? "col-span-2 min-h-[380px]" : "col-span-1 min-h-[320px]"
                  }`}
                >
                  <img
                    src={item.image}
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover absolute inset-0"
                    alt={`Styling detail aspect ${iIdx + 1}`}
                  />
                  {/* Subtle hover gradient */}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/50 to-transparent pointer-events-none z-0"></div>

                  <div className="absolute top-4 right-4 z-10 flex gap-1.5 opacity-100" data-html2canvas-ignore="true">
                    <button
                      onClick={() => handleSelectImageSource("lookbook", "lookbookItems", iIdx)}
                      className="bg-black/95 text-white p-2 rounded-xl text-xs hover:bg-[#ff3e00] shadow-md flex items-center gap-1 cursor-pointer"
                      title="화보 이미지 변경"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#ff9000]" />
                    </button>
                    <button
                      onClick={() => handleRemoveLookbook(item.id)}
                      className="bg-red-600/90 text-white p-2 rounded-xl text-xs hover:bg-red-700 shadow-md flex items-center justify-center cursor-pointer"
                      title="화보 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Lookbook dynamic controls on Canvas */}
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3" data-html2canvas-ignore="true">
              <button
                onClick={() => handleAddLookbook("full")}
                className="border-2 border-dashed border-gray-200 hover:border-slate-800 bg-white text-gray-600 hover:text-slate-900 font-bold py-3 px-5 rounded-1.5xl transition-all text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#ff9000]" />
                1단 가로 와이드 화보 증설
              </button>
              <button
                onClick={() => handleAddLookbook("half")}
                className="border-2 border-dashed border-gray-200 hover:border-slate-800 bg-white text-gray-600 hover:text-slate-900 font-bold py-3 px-5 rounded-1.5xl transition-all text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4 text-[#ff9000]" />
                2단 스몰 대칭 아웃핏 증설
              </button>
            </div>
          </section>

          {/* Section 6: Point 2 Feature Detail Block (스플릿 2 - 리버스 레이아웃 / 다크테마) */}
          <section id="slice-feature2" ref={feature2Ref} className="bg-slate-950 text-white overflow-hidden">
            <div className="flex flex-col md:flex-row-reverse items-stretch min-h-[460px]">
              
              {/* Point 2 Side textual description */}
              <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-slate-900">
                <span className="text-[#ff9000] font-oswald text-[11px] font-black tracking-widest mb-3.5 uppercase">POINT 02</span>

                <div className="relative group/f2">
                  <h3 
                    className="text-2xl font-black mb-5 leading-tight text-white focus:outline-none"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => setDetailState({ ...detailState, feature2Title: e.currentTarget.innerText })}
                  >
                    {detailState.feature2Title}
                  </h3>
                  <p 
                    className="text-gray-400 leading-relaxed text-xs md:text-[13px] break-keep font-medium focus:outline-none"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => setDetailState({ ...detailState, feature2Desc: e.currentTarget.innerText })}
                  >
                    {detailState.feature2Desc}
                  </p>
                  
                  {/* Rewrite trigger on dark card */}
                  <div className="absolute top-0 right-0" data-html2canvas-ignore="true">
                    <button
                      onClick={() => setRewriteModalSource({ field: "feature2Desc", label: "소구 포인트 02 상세본문", currentText: detailState.feature2Desc })}
                      className="text-[9px] bg-slate-800 hover:bg-slate-700 p-1 rounded text-slate-300 flex items-center cursor-pointer"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-[#ff9000]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Point 2 Side photography media */}
              <div className="w-full md:w-1/2 min-h-[350px] bg-slate-800 relative group/pic2">
                <img
                  src={detailState.feature2Image}
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover"
                  alt="Feature Point 2 Technical Details"
                />
                
                <div className="absolute top-4 right-4 opacity-100 group-hover/pic2:opacity-100 transition-opacity" data-html2canvas-ignore="true">
                  <button
                    onClick={() => handleSelectImageSource("single", "feature2Image")}
                    className="bg-black/85 text-white px-3 py-2.5 rounded-xl shadow-2xl text-xs hover:bg-[#ff3e00] transition flex items-center gap-1 cursor-pointer border border-[#ff3e00]/20 font-bold"
                  >
                    <Upload className="w-3 h-3 text-[#ff9000]" /> 사진교체
                  </button>
                </div>
              </div>

            </div>
          </section>

          {/* Section 7: Color options section (컬러 옵션) */}
          <section id="slice-colors" ref={colorsRef} className="p-8 md:p-12 bg-white border-b border-gray-100 text-center">
            
            <div className="mb-10 text-center">
              <span className="font-oswald text-xs font-black text-gray-400 tracking-widest uppercase block mb-1">COLOR SELECTION</span>
              <h2 className="text-2.5xl font-black text-gray-950">선택 가능한 다채로운 컬러 옵션</h2>
              <p className="text-gray-400 text-[11px] mt-1.5 font-medium leading-normal">각 옵션별 전면(Front) 및 상세컷 앵글을 업로드해 완벽한 구매를 유도할 수 있습니다.</p>
            </div>

            {/* Colors Groups Containers */}
            <div className="space-y-12">
              {detailState.colorOptions.map((opt, oIdx) => (
                <div key={opt.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-5.5 relative group/color-card">
                  
                  {/* Delete option btn */}
                  <div className="absolute top-4 right-4" data-html2canvas-ignore="true">
                    <button
                      onClick={() => handleRemoveColorOption(opt.id)}
                      disabled={detailState.colorOptions.length <= 1}
                      className="text-red-500 hover:bg-slate-200/80 p-2 rounded-xl transition cursor-pointer"
                      title="옵션 그룹 삭제"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h4 
                    className="text-center font-black text-sm md:text-base mb-6 text-gray-800 focus:bg-white inline-block px-3 py-1 rounded"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const updated = [...detailState.colorOptions];
                      updated[oIdx].name = e.currentTarget.innerText;
                      setDetailState({ ...detailState, colorOptions: updated });
                    }}
                  >
                    {opt.name}
                  </h4>

                  <div className="grid grid-cols-2 gap-4">
                    
                    {/* Image slot 1: FRONT VIEW */}
                    <div className="bg-white rounded-xl p-3 border border-slate-200/60 relative group/opt-img flex flex-col items-center shadow-xs">
                      <img
                        src={opt.images[0]}
                        crossOrigin="anonymous"
                        className="w-full h-48 md:h-56 object-contain"
                        alt={`${opt.name} Profile`}
                      />
                      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1 mt-2 block">Angle Front</span>
                      
                      <div className="absolute top-2 right-2 opacity-100" data-html2canvas-ignore="true">
                        <button
                          onClick={() => handleSelectImageSource("color", "front", undefined, oIdx)}
                          className="bg-black/90 p-1.5 rounded-lg text-white hover:bg-[#ff3e00] transition cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#ff9000]" />
                        </button>
                      </div>
                    </div>

                    {/* Image slot 2: DETAIL VIEW */}
                    <div className="bg-white rounded-xl p-3 border border-slate-200/60 relative group/opt-img flex flex-col items-center shadow-xs">
                      <img
                        src={opt.images[1]}
                        crossOrigin="anonymous"
                        className="w-full h-48 md:h-56 object-contain"
                        alt={`${opt.name} Detail`}
                      />
                      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider mb-1 mt-2 block">Angle Detail</span>
                      
                      <div className="absolute top-2 right-2 opacity-100" data-html2canvas-ignore="true">
                        <button
                          onClick={() => handleSelectImageSource("color", "detail", undefined, oIdx)}
                          className="bg-black/90 p-1.5 rounded-lg text-white hover:bg-[#ff3e00] transition cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-[#ff9000]" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center" data-html2canvas-ignore="true">
              <button
                onClick={handleAddColorOption}
                className="inline-flex cursor-pointer border-2 border-dashed border-gray-200 hover:border-slate-800 bg-white text-gray-600 hover:text-slate-900 font-bold py-3.5 px-6 rounded-2xl transition-all text-xs items-center gap-1.5 mx-auto"
              >
                <PlusCircle className="w-4 h-4 text-[#ff9000]" />
                새로운 상품 컬러 사양 정보 증설
              </button>
            </div>
          </section>

          {/* Section 8: Detail Cuts Block (제품 상세 디테일 컷) */}
          <section id="slice-details" ref={detailsRef} className="p-8 md:p-12 bg-gray-50 border-b border-gray-100 text-center">
            
            <div className="mb-10 text-center">
              <span className="font-oswald text-xs font-black text-gray-400 tracking-widest uppercase block mb-1">DETAIL SLIDES</span>
              <h2 className="text-2.5xl font-black text-gray-950">공신력 높이는 실물 근접 상세 컷</h2>
              <p className="text-gray-400 text-[11px] mt-1.5 font-medium leading-normal">갑발, 힐 자수, 봉제선, 와플 코 가공 솔 등 핵심 텍스처를 확대 노출하여 신뢰감을 극대화합니다.</p>
            </div>

            <div className="grid grid-cols-2 gap-4.5 items-start text-left">
              {detailState.detailCuts.map((item, dIdx) => (
                <div
                  key={item.id}
                  className={`relative group/dc rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-white flex items-center justify-center ${
                    item.type === "full" ? "col-span-2 min-h-[360px]" : "col-span-1 min-h-[300px]"
                  }`}
                >
                  <img
                    src={item.image}
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover absolute inset-0"
                    alt={`Product detail aspect ${dIdx + 1}`}
                  />
                  
                  <div className="absolute top-4 right-4 z-10 flex gap-1.5 opacity-100" data-html2canvas-ignore="true">
                    <button
                      onClick={() => handleSelectImageSource("detail", "detailCuts", dIdx)}
                      className="bg-black/95 text-white p-2 rounded-xl text-xs hover:bg-[#ff3e00] shadow-md flex items-center gap-1 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#ff9000]" />
                    </button>
                    <button
                      onClick={() => handleRemoveDetailCut(item.id)}
                      className="bg-red-600/90 text-white p-2 rounded-xl text-xs hover:bg-red-700 shadow-md flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3" data-html2canvas-ignore="true">
              <button
                onClick={() => handleAddDetailCut("full")}
                className="border-2 border-dashed border-gray-200 hover:border-slate-800 bg-white text-gray-600 hover:text-slate-900 font-bold py-3 px-5 rounded-1.5xl transition-all text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#ff9000]" />
                1단 디테일 클로즈업 사진 증설
              </button>
              <button
                onClick={() => handleAddDetailCut("half")}
                className="border-2 border-dashed border-gray-200 hover:border-slate-800 bg-white text-gray-600 hover:text-slate-900 font-bold py-3 px-5 rounded-1.5xl transition-all text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4 text-[#ff9000]" />
                2단 바둑판 상세 구석 컷 증설
              </button>
            </div>
          </section>

          {/* Section 9: Specification and CS Policy Grid */}
          <section id="slice-specification" ref={specRef} className="p-8 md:p-14 bg-slate-900 text-white flex flex-col">
            
            <span className="font-oswald text-xs font-black tracking-widest mb-2 text-[#ff9000] text-center uppercase block">SPECIFICATION & SIZES</span>
            <h3 className="text-2xl font-black text-center text-white mb-10 leading-tight">제품 정규 사양 표 및 교환고시</h3>

            <div className="max-w-xl mx-auto w-full mb-10">
              <h4 className="font-black text-xs uppercase tracking-wide text-slate-300 mb-3 border-b border-slate-800 pb-2.5 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#ff9000]" /> 기재 정보 공시 목록
              </h4>
              
              <div className="border border-slate-850 rounded-xl overflow-hidden font-medium text-xs leading-normal bg-black/20">
                {detailState.specs.map((item, sIdx) => (
                  <div key={item.id} className={`flex items-stretch border-b border-slate-850 last:border-b-0 ${sIdx % 2 === 0 ? "bg-slate-900/60" : "bg-transparent"}`}>
                    <div className="w-1/3 p-4 bg-slate-950 text-slate-300 font-extrabold border-r border-slate-850 break-keep">
                      {item.name}
                    </div>
                    <div className="w-2/3 p-4 text-slate-100 flex items-center">
                      <span
                        className="focus:bg-white/10 p-1 rounded"
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) => handleUpdateSpec(item.id, "value", e.currentTarget.innerText)}
                      >
                        {item.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sizes recommendation table */}
            <div className="max-w-xl mx-auto w-full mb-10 bg-black/10 p-5 rounded-2xl border border-slate-800">
              <h4 className="font-black text-xs text-slate-300 mb-3.5 tracking-wide uppercase flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" /> 보유 중인 실시간 주문 가능 치수
              </h4>
              
              <div className="flex flex-wrap gap-2">
                {detailState.sizes.length === 0 ? (
                  <span className="text-xs text-gray-500 italic">왼쪽 메뉴에서 사이즈 값들을 활성화 해주십시오.</span>
                ) : (
                  detailState.sizes.map((sz) => (
                    <span key={sz} className="bg-slate-900 border border-slate-800 text-slate-100 px-3.5 py-1.5 rounded-lg text-xs font-black font-oswald tracking-wide min-w-[50px] text-center">
                      {sz}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Dynamic Customer Policy notes */}
            <div className="max-w-xl mx-auto w-full bg-slate-950 p-6 rounded-2xl border border-slate-800 leading-relaxed font-semibold text-xs text-slate-400 whitespace-pre-wrap">
              {detailState.noticeCs}
            </div>

            <div className="text-center text-[10px] text-gray-600 font-oswald mt-10">
              <span>SNEAKERS AUTO MASTER BUILDER SYSTEM © RIGHTS</span>
            </div>
          </section>

          {/* Bottom persistent Brand hardcoded Banner */}
          <section id="slice-bottom-banner" ref={bottomBannerRef} className="w-full bg-[#1e293b] overflow-hidden flex flex-col items-center">
            <img 
              src="https://raw.githubusercontent.com/jhko0174/oslo/main/assets/brand/00.12.png" 
              crossOrigin="anonymous" 
              className="w-full object-cover pointer-events-none select-none" 
              alt="Brand Bottom Premium Info Banner"
            />
          </section>

        </div>
      </main>

      {/* --- REUSEABLE MODAL 1: HIGH QUALITY IMAGE SELECTOR & AI STUDIO --- */}
      {imageModalSource !== null && (
        <div id="image-selection-modal" className="fixed inset-0 bg-[#020617]/85 backdrop-blur-md z-[1001] flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1f2937] rounded-2.5xl p-6.5 w-full max-w-2xl shadow-[0_30px_70px_rgba(0,0,0,0.8)] max-h-[92vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#1f2937]">
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-1.5">
                  <ImageIcon className="w-5 h-5 text-[#ff3e00]" /> SNEAKERS 이미지 스마트 삽입 허브
                </h3>
                <p className="text-[11px] text-[#9ca3af] mt-0.5">상세 슬롯을 장식할 실사 파일을 세 가지 방식으로 자유롭게 세팅해 보십시오.</p>
              </div>
              <button
                onClick={() => setImageModalSource(null)}
                className="text-gray-400 hover:text-white bg-[#1f2937] hover:bg-slate-800 p-2 rounded-xl transition cursor-pointer"
              >
                닫기
              </button>
            </div>

            {/* CORE METHOD 1: LOCAL PC FILE UPLOAD CONTAINER */}
            <div className="my-5.5 bg-[#1e293b]/50 border border-dashed border-[#ff9000]/40 p-5 rounded-2xl text-center">
              <span className="block text-xs font-bold text-[#ff9000] mb-2">📁 내 컴퓨터 PC 파일 직접 업로드</span>
              <p className="text-[11px] text-slate-400 mb-4">상품 원본 스냅 소장 파일을 끌어다 넣으시거나 클릭해서 고르세요. (JPG/PNG 가용)</p>
              
              <label className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-600 to-[#ff3e00] hover:shadow-lg hover:brightness-110 text-white font-extrabold text-xs py-3 px-5 rounded-xl cursor-pointer transition-all">
                <Upload className="w-4 h-4" /> PC에서 이미지 파일 선택
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePcFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* CORE METHOD 2: AI GENERATOR */}
            <div className="my-5.5 bg-[#1f2937] border border-[#374151] p-5 rounded-2xl">
              <span className="block text-xs font-bold text-white mb-2 flex items-center gap-1">
                <Sparkles className="w-4 h-4 text-[#ff9000] animate-pulse" /> Gemini AI 고해상도 맞춤 제품화보 생성
              </span>
              <p className="text-[11px] text-gray-400 mb-3.5 leading-relaxed break-keep">
                프롬프트 칸에 만들고자 하는 신발, 구도, 장식을 적어보세요. Gemini 2.5-Image 가 완벽히 빌드해 씌워드립니다. (예: &quot;Vibrant futuristic sneakers layout in concrete grey studio with orange warm lighting&quot;)
              </p>

              <div className="flex gap-2.5">
                <input
                  type="text"
                  value={aiImagePrompt}
                  onChange={(e) => setAiImagePrompt(e.target.value)}
                  className="flex-1 bg-[#111827] border border-[#334155] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#ff3e00] font-medium"
                  placeholder="원하시는 제품 상세 컨셉 영문 기술..."
                />
                <button
                  onClick={handleGenerateAiImage}
                  disabled={isAiImageGenerating}
                  className="bg-[#ff3e00] hover:bg-orange-600 disabled:opacity-50 text-white font-black px-5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {isAiImageGenerating ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {isAiImageGenerating ? "화보 생성 중..." : "AI 생성"}
                </button>
              </div>
            </div>

            {/* CORE METHOD 3: STOCK IMAGES GALLERIES */}
            <div className="mt-6">
              <span className="block text-xs font-extrabold text-slate-300 mb-3.5">🔍 스튜디오 감성 스탁 사진 도서관 (Preset Catalog)</span>
              
              <div className="space-y-6">
                {PRESET_APP_IMAGES.map((cat, cIdx) => (
                  <div key={cIdx} className="space-y-2">
                    <span className="text-[10px] font-black text-[#ff9000] uppercase tracking-wider block">{cat.category}</span>
                    <div className="grid grid-cols-4 gap-2">
                      {cat.items.map((pic, pIdx) => (
                        <div
                          key={pIdx}
                          onClick={() => handleApplySelectedImage(pic.url)}
                          className="group/item relative h-18 md:h-22 rounded-xl overflow-hidden border border-[#1f2937] hover:border-[#ff3e00] cursor-pointer bg-[#111827] shadow-sm transform hover:scale-103 transition-all"
                        >
                          <img
                            src={pic.url}
                            className="w-full h-full object-cover filter brightness-95 group-hover/item:brightness-110"
                            alt={pic.name}
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-black/60 p-1 text-center text-[8.5px] text-gray-300 font-bold tracking-tight truncate leading-normal">
                            {pic.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- REUSEABLE MODAL 2: INTERACTIVE AI BLOCK REWRITING --- */}
      {rewriteModalSource !== null && (
        <div id="rewrite-modal" className="fixed inset-0 bg-[#020617]/85 backdrop-blur-md z-[1002] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#111827] border border-[#1f2937] rounded-3xl p-6.5 w-full max-w-md shadow-[0_25px_60px_rgba(0,0,0,0.8)]">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#1f2937] mb-4.5">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#ff3e00]" /> AI 구절 맞춤 수정 마법사
              </h3>
              <button
                onClick={() => setRewriteModalSource(null)}
                className="text-gray-400 hover:text-white text-xs bg-[#1f2937] p-1.5 rounded-lg cursor-pointer"
              >
                취소
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Target Segment</span>
                <p className="text-xs font-black text-[#ff9000]">[{rewriteModalSource.label}] 영역</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Original Text</span>
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs text-slate-300 leading-relaxed font-semibold">
                  {rewriteModalSource.currentText}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-white mb-1.5">수정 방향성 요구 기재</label>
                <input
                  type="text"
                  value={rewriteInstruction}
                  onChange={(e) => setRewriteInstruction(e.target.value)}
                  className="w-full bg-[#1e293b] border border-[#334155] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff3e00] font-medium"
                  placeholder="예: '더 감동적이고 시처럼 써줘', '전문적인 기술 용어 섞어줘'"
                />
              </div>

              <button
                onClick={handleRewriteBlock}
                disabled={isRewriting}
                className="w-full cursor-pointer bg-gradient-to-r from-[#ff3e00] to-[#ff9000] text-white font-extrabold py-3 rounded-xl text-xs tracking-wider flex items-center justify-center gap-1.5 hover:shadow-lg disabled:opacity-50 transition-all"
              >
                {isRewriting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                {isRewriting ? "AI 문정 정제 가습 중..." : "AI 교정 카피 변경"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
