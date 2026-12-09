# RISC-V Datapath Lab — Bài tập Chương 5 (IT3030)

**Tác giả:** Nguyễn Quang Trung — MSSV **202516277** · HUST IT3030

Web mô phỏng tương tác **datapath RISC-V đơn chu kỳ** cho bài tập Chương 5:
dịch 4 lệnh `lw / sw / or / beq` sang mã máy và lần theo giá trị, tín hiệu
điều khiển trên sơ đồ.

## Chạy

```bash
npm install
npm run dev        # http://localhost:3000
```

Bản production:

```bash
npm run build
npm run start
```

Kiểm thử:

```bash
npm test           # vitest: mã hoá 4 lệnh + trace 4 chu kỳ + seed thay đổi
```

## Chương trình mô phỏng

| Địa chỉ | Lệnh | Mã máy |
|---|---|---|
| `0x00401000` | `lw x6, -4(x9)` | `0xFFC4A303` |
| `0x00401004` | `sw x6, 8(x9)` | `0x0064A423` |
| `0x00401008` | `or x4, x5, x6` | `0x0062E233` |
| `0x0040100C` | `beq x4, x4, L1` | `0xFE420AE3` |

Dữ liệu đầu: `x5 = 6`, `x9 = 0x10012004`, `Mem[0x10012000] = 12`.
Kết quả 4 chu kỳ đầu: `x6 = 12`, `Mem[0x1001200C] = 12`, `x4 = 14`,
`beq` luôn nhảy về `L1` (lặp vô hạn).

## Tính năng

- Sơ đồ datapath vẽ lại theo slide Chương 5 (RV32, P&H): PC, Instruction
  memory, Registers, Imm Gen, ALU, ALU control, Data memory, 2 bộ cộng, 3 MUX,
  cổng AND, Control.
- **Bước / Tự chạy / Lùi / Đặt lại**; highlight đường đi dữ liệu và giá trị
  (hex) trên từng dây; badge tín hiệu điều khiển 0/1.
- **Giao diện gọn trong một màn hình** trên desktop: sơ đồ lớn bên trái, panel
  bên phải chia tab *Lời giải / Chương trình / Tín hiệu / Giá trị / Thanh ghi /
  Bộ nhớ*; có nút **Toàn màn hình** cho sơ đồ (Esc để thoát).
- Tab **Tín hiệu** và **Giá trị** là bảng đáp án tĩnh cho câu 2; chọn lệnh
  `lw/sw/or/beq` ở đầu tab (nút có chấm xanh là lệnh đang chạy). Bảng xếp dọc
  để không phải cuộn ngang; dùng `X` cho don't care và ghi chú khi bộ nhớ/thanh
  ghi không hoạt động.
- Sửa `x5`, `x9`, word tại `x9 - 4` trước khi chạy; `x9` phải là bội số của 4.
  `x0` luôn bằng 0. Reset không xoá dữ liệu đã sửa; "Khôi phục đề" trả về đề bài.
- Bảng tín hiệu điều khiển 7 tín hiệu + ALU control, Zero, PCSrc; bảng so sánh
  4 lệnh, cột lệnh hiện tại được tô sáng.
- Bấm một lệnh trong panel chương trình để xem **phân rã bit** R/I/S/B và mã
  máy; dialog có đích nhánh của `beq`.
- **Chế độ ôn tập**: ẩn giá trị trên sơ đồ, bảng tín hiệu và lời giải; bấm
  "Hiện đáp án" để kiểm tra.
- Cảnh báo vòng lặp vô hạn và bộ đếm số lần quay lại `L1`.

## Hiệu ứng / trình bày

- Đường dữ liệu đang hoạt động: xanh đậm, có xung chạy; khối đang dùng: nền
  xanh nhạt + viền đậm; khối không dùng bị mờ.
- Tín hiệu điều khiển: nét đứt đỏ, badge `Tên = 0/1`; giá trị trên dây: đỏ,
  font mono, có nền trắng.
- Chú thích màu ngay trên header sơ đồ; rê chuột lên khối để xem tooltip mô tả.
- Tôn trọng `prefers-reduced-motion` (tắt xung chạy khi người dùng yêu cầu).

## Phím tắt

`Space` / `→`: bước tiếp · `←`: lùi · `A`: tự chạy/tạm dừng · `R`: đặt lại ·
`H`: bật/tắt chế độ ôn tập.

## Cấu trúc chính

```
src/
  app/                 layout, page, globals.css, icon.svg
  components/          Datapath (SVG), LabPage, các panel, dialog, NumberField
  hooks/useSimulator.ts  reducer step/back/reset/seed/auto/quiz
  lib/
    isa.ts             encode/decode + bit fields cho 4 lệnh
    program.ts         chương trình, seed, địa chỉ dẫn xuất
    simulator.ts       trạng thái CPU, control, executeStep -> trace
    datapath-layout.ts toạ độ khối/dây của sơ đồ
    datapath-active.ts nhãn giá trị, badge điều khiển, active-set theo lệnh
```

Mô phỏng bám đúng quy ước slide Chương 5: ALUOp 2 bit
(`00` add, `01` sub, `10` R-type), ALU control 4 bit
(`0000` AND, `0001` OR, `0010` add, `0110` sub); `PCSrc = Branch AND Zero`;
địa chỉ nhánh = `PC + imm` (không phải PC+4+imm).
