export interface BoardColumnConfig {
  id: string;
  key: string; // ví dụ: "TO DO", "CONCEPTING", "DESIGN", "DONE"
  label: string; // tên hiển thị trên header cột
  wipLimit: number | null; // giới hạn số issue trên cột (null = không giới hạn)
  accentColor: string; // mã màu badge / viền cột
  order: number;
}
