import type { OrderStatusKey } from "./types";

export interface DeliveryZoneConfig {
  id: string;
  title: string;
  fee: number;
  freeThreshold: number | null;
  eta: string;
  coverage: string;
  isPickup?: boolean;
}

export interface StoreBranch {
  id: string;
  name: string;
  address: string;
  note: string;
}

export interface OrderStatusDefinition {
  key: OrderStatusKey;
  label: string;
  description: string;
  step: number;
}

export const STORE_CONFIG = {
  brandName: "AZI MARKET",
  brandNameMn: "Ази маркет",
  foundedYear: 1999,
  taglineEn: "A LITTLE BOX FULL OF JAPAN.",
  taglineMn: "Японоос ирсэн жижигхэн гайхамшгууд",
  descriptionMn:
    "1999 оноос хойш Японы жинхэнэ амттан, гоймон, амтлагч, матча, цай кофе болон өдөр тутмын хэрэгцээт бүтээгдэхүүнүүдийг Монголын хэрэглэгчдэд хүргэж байна.",
  phones: ["85405050", "77440880"],
  primaryPhone: "85405050",
  email: "azimarketmanager@gmail.com",
  social: {
    facebook: "https://www.facebook.com/Azimarket",
    instagram: "https://www.instagram.com/Azimarket",
    youtube: "https://www.youtube.com/azimarket",
  },
  branches: [
    {
      id: "golomt-50",
      name: "50 мянгат салбар",
      address: "50 мянгат Голомт хотхоны зүүн талд төв зам дагуу",
      note: "Төв замын дагуу · 4 зам орчмын захиалга авах цэг",
    },
    {
      id: "ikh-nayad",
      name: "Их Наяд Плаза салбар",
      address: "Их Наяд Плаза, B1 давхар",
      note: "Япон хүнс, амттан, гоймон, амтлагчийн бүрэн сонголт",
    },
    {
      id: "tara-center",
      name: "Тара Центр салбар",
      address: "Тара Центр, 2-р давхар, В250 тоот",
      note: "Хан-Уул дүүрэг · Бэлэг болон өдөр тутмын япон бүтээгдэхүүн",
    },
  ] as StoreBranch[],
  deliverySchedule: {
    cutoffHour: 16,
    maxHours: 48,
    summaryMn:
      "Төлбөр баталгаажсанаас хойш 48 цагийн дотор хүргэгдэнэ. Өдрийн 16:00 цагаас өмнө баталгаажсан захиалга маргааш өдөртөө, 16:00 цагаас хойш баталгаажсан захиалга маргаашийн татан авалтад бүртгэгдэж дараагийн өдөр хүргэгдэнэ.",
    coverageMn:
      "Баруун: Таван шар хүртэл · Хойд: 7 буудал хүртэл · Зүүн: Офицеруудын ордон, Цайз 16 хүртэл · Урд: Нисэх–Яармаг хүртэл",
  },
  deliveryZones: [
    {
      id: "ub-standard",
      title: "Энгийн хүргэлт (Улаанбаатар хот)",
      fee: 8000,
      freeThreshold: 299999,
      eta: "Төлбөр баталгаажсанаас хойш 24–48 цагт (16:00-аас өмнө бол маргааш)",
      coverage:
        "Баруун: Таван шар · Хойд: 7 буудал · Зүүн: Офицеруудын ордны тойрог, Цайз 16 · Урд: Нисэх–Яармаг хүртэл",
    },
    {
      id: "pickup-4zam",
      title: "4 зам салбараас очиж авна",
      fee: 0,
      freeThreshold: null,
      eta: "Захиалга баталгаажсаны дараа салбараас бэлэн болмогц мэдэгдэнэ",
      coverage: "Салбараас өөрөө очиж авах (хүргэлтийн төлбөргүй)",
      isPickup: true,
    },
    {
      id: "gift-6-15",
      title: "6–15ш бэлгийн багц хүргэлт",
      fee: 15000,
      freeThreshold: 1000000,
      eta: "Төлбөр баталгаажсанаас хойш 24–48 цагт",
      coverage:
        "6–15 ширхэг хүртэлх бэлгийн хүргэлт · УБ хотын үндсэн бүсүүд (Таван шар, 7 буудал, Цайз 16, Нисэх–Яармаг)",
    },
    {
      id: "gift-16-30",
      title: "16–30ш бэлгийн багц хүргэлт",
      fee: 20000,
      freeThreshold: 1000000,
      eta: "Төлбөр баталгаажсанаас хойш 24–48 цагт",
      coverage:
        "16–30 ширхэг хүртэлх бэлгийн хүргэлт · УБ хотын үндсэн бүсүүд (Таван шар, 7 буудал, Цайз 16, Нисэх–Яармаг)",
    },
  ] as DeliveryZoneConfig[],
  bankTransfer: {
    bankName: "Хаан банк",
    accountNumber: "520005005175556096",
    accountHolder: "Алтандүрэм ХХК",
    referenceNote: "Утасны дугаар болон захиалгын дугаараа бичнэ үү",
    policyNote:
      "Та захиалсан барааны төлбөрөө 100% урьдчилан шилжүүлснээр захиалга баталгаажна. Төлбөр дутуу хийгдсэн тохиолдолд хүргэлт хийгдэх боломжгүйг анхаарна уу.",
  },
  orderStatuses: [
    {
      key: "pending_payment",
      label: "Төлбөр хүлээгдэж байна",
      description: "Захиалга бүртгэгдсэн · Дансаар эсвэл QPay-р 100% баталгаажуулалт хүлээж байна",
      step: 1,
    },
    {
      key: "payment_verified",
      label: "Төлбөр баталгаажсан",
      description: "Төлбөр хүлээн авсан · Ази маркет агуулах руу дамжуулагдсан",
      step: 2,
    },
    {
      key: "packing",
      label: "Хайрцаглаж бэлтгэж байна",
      description: "Япон бүтээгдэхүүнүүдийг нямбай шалгаж боож байна",
      step: 3,
    },
    {
      key: "out_for_delivery",
      label: "Хүргэлтэд гарсан",
      description: "Хүргэлтийн ажилтан таны хаяг руу замдаа гарлаа",
      step: 4,
    },
    {
      key: "delivered",
      label: "Хүргэгдсэн",
      description: "Захиалга амжилттай хүлээлгэн өглөө",
      step: 5,
    },
    {
      key: "cancelled",
      label: "Цуцлагдсан",
      description: "Захиалга цуцлагдсан",
      step: 0,
    },
  ] as OrderStatusDefinition[],
};

export function formatMnt(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")}₮`;
}

export function calculateDeliveryFee(zoneId: string, subtotal: number): number {
  const zone = STORE_CONFIG.deliveryZones.find((z) => z.id === zoneId);
  if (!zone) return 8000;
  if (zone.isPickup) return 0;
  if (zone.freeThreshold !== null && subtotal >= zone.freeThreshold) return 0;
  return zone.fee;
}
