import { DetailPageState } from "./types";

export const initialDetailPageState: DetailPageState = {
  guaranteeTitle: "정품 200% 책임보상제",
  guaranteeSub: "정품이 아닐 시 결제 금액의 2배를 전액 보상해 드립니다.",
  guaranteeBadgeText: "正品",
  guaranteeBadgeSub: "100% ORIGINAL",
  guaranteeDesc: "슈니커S(SNEAKERS)에서 선보이는 모든 상품은 국내외 정식 정품 검증 기관 및 엄격한 자체 인스펙터의 다중 전수 검사를 완벽히 거친 미사용 정품입니다. 가품일 시 소비자 피해 구제 기준법에 의거하여 즉각 책임을 다하겠습니다.",

  heroBrand: "HERITAGE SNEAKER SELECTION",
  heroTitle: "나이키 LD 1000 빈티지 코랄 러너 오렌지\n70년대 빈티지 아카이브로 마스터 빌드하다.",
  heroHooks: [
    "70년대 올드스쿨 오리지널 육상 슈즈의 감각적인 빈티지 복각 라인",
    "뛰어난 통기성과 강인함을 겸비한 프리미엄 스포티 에어 메쉬 원단 장착",
    "오리지널 러버 와플 트레드 아웃솔이 선사하는 흔들림 없는 완벽한 접지력"
  ],
  heroImage: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80",

  pageProductName: "[국내배송] 나이키 LD 1000 빈티지 오리지널 러닝화 - 코랄 선셋 골드 (HQ0100-341)",
  pageProductDesc: "오래 간직될 나이키 러닝 헤리티지의 찬란한 깊이, 그 자체로 완성이 되는 데일리 레트로 아웃핏",

  feature1Title: "세월을 뛰어넘는 아름다움, 오리지널 복각 디테일",
  feature1Desc: "1070년대 나이키의 클래식 러닝 라인을 완벽하게 고증하였습니다. 특유의 빈티지 가공이 된 부드러운 스웨이드 가죽과 은은한 미색의 에어 메쉬 갑피가 한층 무르익은 클래식 스타일링을 연출하며, 인디고 레드 힐탭 스우시 로고가 미니멀한 매력을 더해줍니다.",
  feature1Image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",

  lookbookItems: [
    {
      id: "lb-1",
      image: "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=850&q=80",
      type: "half"
    },
    {
      id: "lb-2",
      image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=850&q=80",
      type: "half"
    }
  ],

  feature2Title: "와플 아웃솔과 테크니컬 EVA 클래식 미드솔",
  feature2Desc: "나이키의 창업주 빌 바우어만이 아침식사 와프 기계에서 영감을 받아 특허 발명한 '러버 와플 트레드 슬립 가공 아웃솔'을 차용했습니다. 물기나 거친 지면에서도 극상의 접지력을 책임지며, 가볍고 유연하게 수축-이완하는 현대식 EVA 솔이 안착되어 있어 착지와 보행을 안전하고 편안하게 충격 분산 유도합니다.",
  feature2Image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",

  colorOptions: [
    {
      id: "co-1",
      name: "옵션 01. 코랄 선셋 (Sunset Orange & Emerald)",
      images: [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=600&q=80"
      ]
    }
  ],

  detailCuts: [
    {
      id: "dc-1",
      image: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=800&q=80",
      type: "half"
    },
    {
      id: "dc-2",
      image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80",
      type: "half"
    }
  ],

  specs: [
    { id: "sp-1", name: "상품소재", value: "천연가죽(소), 나일론 메쉬, 폴리에스터, 합성고무" },
    { id: "sp-2", name: "색상구분", value: "코랄 오렌지 / 힐탭 에메랄드 / 중창 크림 세일" },
    { id: "sp-3", name: "치수규격", value: "220mm - 290mm (5단위 정사이즈)" },
    { id: "sp-4", name: "제조국가", value: "인도네시아 / NIKE Inc." },
    { id: "sp-5", name: "수입유통", value: "공식 병행수입 특허 및 정식관세기 완료" },
    { id: "sp-6", name: "품질보증", value: "공정거래위원회 공고 소비자 분쟁해결기준 제공" }
  ],
  sizes: ["225", "230", "235", "240", "245", "250", "255", "260", "265", "270", "275", "280"],
  noticeCs: "● 배송 안내\n- 모든 상품은 이중 튼튼 박스 및 기포 완충 패킹 처리하여 안전 발송됩니다.\n- 평일 오후 3시 이전 결제 완료 건은 당일 출고 처리를 기본 원칙으로 합니다. (공휴일 제외)\n\n● 교환 및 반품 안내\n- 실외 신발 착용 흔적이 있거나, 본품 레드 슈박스(Nike 박스) 훼손, 훼손 랩 제거 시에는 반품 처리가 제한될 수 있습니다.\n- 구성 사은품 누락 혹은 가죽의 미세한 공정 본드 흔적은 초기 제작상 불량이 아님을 고지드립니다."
};
