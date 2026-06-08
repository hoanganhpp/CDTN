-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th6 08, 2026 lúc 06:43 PM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `billnewss`
--

DELIMITER $$
--
-- Thủ tục
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `AddProduct` (IN `p_IdAcc` INT, IN `p_IdProduct` INT)   BEGIN
    DECLARE product_count INT;

    -- Kiểm tra xem sản phẩm đã tồn tại hay chưa
    IF NOT EXISTS (
        SELECT 1 
        FROM historyacc 
        WHERE IdAcc = p_IdAcc AND IdProduct = p_IdProduct
    ) THEN
        -- Đếm số lần IdProduct đã được thêm cho IdAcc
        SELECT COUNT(*) INTO product_count 
        FROM historyacc 
        WHERE IdAcc = p_IdAcc;

        -- Nếu số lần thêm đã đạt tối đa, xóa item đầu tiên
        IF product_count >= 4 THEN
            DELETE FROM historyacc
            WHERE IdAcc = p_IdAcc
            ORDER BY IdProduct ASC  -- Đảm bảo có logic để xác định cái cũ nhất
            LIMIT 1;
        END IF;

        -- Thêm giá trị mới
        INSERT INTO historyacc (IdAcc, IdProduct)
        VALUES (p_IdAcc, p_IdProduct);
    ELSE
        SELECT 'Sản phẩm đã tồn tại trong danh sách.' AS Message;
    END IF;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `account`
--

CREATE TABLE `account` (
  `Id` int(11) NOT NULL,
  `Name` varchar(100) NOT NULL,
  `UserName` varchar(100) NOT NULL,
  `Sdt` varchar(100) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `Gender` int(11) NOT NULL,
  `Pass` varchar(100) NOT NULL,
  `Access` int(11) NOT NULL,
  `Classify` varchar(100) NOT NULL,
  `Avt` varchar(1000) NOT NULL,
  `Birthday` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `account`
--

INSERT INTO `account` (`Id`, `Name`, `UserName`, `Sdt`, `Email`, `Gender`, `Pass`, `Access`, `Classify`, `Avt`, `Birthday`) VALUES
(1, 'Admin', '', '0', '', 0, '1', 1, '', '', ''),
(239, '0342266343', '', '342266343', '', 1, '$2b$10$cPef/ZynwDHoX', 2, 'user', 'male.png', ''),
(240, '0123456789', 'Test', '123456789', 'hoanganhbsvn123@gmail.com', 1, '$2b$10$t9JQDRV1GqakDXVLxQZT4OfnILwblVqfbt2whQWb7ROJmi9e4orvi', 2, 'user', '2A1501E9B5C64062B819_1780242795277.png', '2026-05-31'),
(241, '0111111111', '', '111111111', '', 1, '$2b$10$TjcPgYXx1WM7W', 2, 'user', 'male.png', '');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `annout`
--

CREATE TABLE `annout` (
  `Id` int(11) NOT NULL,
  `IdAcc` int(11) NOT NULL,
  `Containt` varchar(1000) NOT NULL,
  `Date` datetime NOT NULL,
  `Status` int(11) NOT NULL,
  `IdBill` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `annout`
--

INSERT INTO `annout` (`Id`, `IdAcc`, `Containt`, `Date`, `Status`, `IdBill`) VALUES
(539, 1, 'Bạn nhận được một đơn hoàng mới', '2026-05-31 13:49:35', 0, 279);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `bill`
--

CREATE TABLE `bill` (
  `Id` int(11) NOT NULL,
  `IdAcc` int(11) NOT NULL,
  `Name` varchar(100) NOT NULL,
  `Sdt` varchar(100) NOT NULL,
  `TotalPrice` int(11) NOT NULL,
  `PriceVoucher` int(11) NOT NULL,
  `Status` int(11) NOT NULL,
  `Address` varchar(1000) NOT NULL,
  `Destination` varchar(1000) NOT NULL,
  `DATETIME` datetime NOT NULL,
  `Note` date NOT NULL,
  `PayMent` varchar(100) NOT NULL,
  `StatusPay` int(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `bill`
--

INSERT INTO `bill` (`Id`, `IdAcc`, `Name`, `Sdt`, `TotalPrice`, `PriceVoucher`, `Status`, `Address`, `Destination`, `DATETIME`, `Note`, `PayMent`, `StatusPay`) VALUES
(147, 217, 'Tuấn Bil', '842048281', 83500, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043590666666667,105.77502666666666', '2024-07-01 19:01:26', '0000-00-00', '', 0),
(148, 217, 'Tuấn Bil', '842048281', 793500, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.0435915,105.775037', '2024-07-01 19:01:35', '0000-00-00', '', 0),
(149, 217, 'Tuấn Bil', '842048281', 113500, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043598666666668,105.77503933333332', '2024-01-01 18:59:59', '0000-00-00', '', 0),
(161, 214, 'Nguyễn Văn Thảo', '832048281', 792500, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043574946077339,105.77498569149479', '2024-10-01 22:28:03', '0000-00-00', '', 0),
(165, 192, 'Mỹ Hoàng', '772179990', 553500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 01:32:25', '0000-00-00', '', 0),
(166, 192, 'Mỹ Hoàng', '772179990', 844500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 01:32:43', '0000-00-00', '', 0),
(167, 192, 'Mỹ Hoàng', '772179990', 1671500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 01:32:59', '0000-00-00', '', 0),
(168, 192, 'Mỹ Hoàng', '772179990', 509500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 01:33:14', '0000-00-00', '', 0),
(169, 216, 'Bảo Luân', '842047271', 1174500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 18:21:27', '0000-00-00', '', 0),
(180, 216, 'Bảo Luân', '842047271', 275500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 18:35:35', '0000-00-00', '', 0),
(186, 216, 'Bảo Luân', '842047271', 295500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 20:12:02', '0000-00-00', '', 0),
(187, 216, 'Bảo Luân', '842047271', 275500, 0, 3, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 20:12:55', '0000-00-00', '', 0),
(188, 216, 'Bảo Luân', '842047271', 885500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 21:31:01', '0000-00-00', '', 0),
(189, 215, 'Đăng Khoa', '832049291', 654500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:42:16', '0000-00-00', '', 0),
(190, 215, 'Đăng Khoa', '832049291', 1812500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:43:34', '0000-00-00', '', 0),
(191, 215, 'Đăng Khoa', '832049291', 329500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:44:29', '0000-00-00', '', 0),
(192, 217, 'Tuấn Bil', '842048281', 510500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:46:33', '0000-00-00', '', 0),
(193, 217, 'Tuấn Bil', '842048281', 374500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:47:24', '0000-00-00', '', 0),
(194, 217, 'Tuấn Bil', '842048281', 2056500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:48:17', '0000-00-00', '', 0),
(195, 218, 'Minh Mỹ', '842049291', 404500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:50:42', '0000-00-00', '', 0),
(196, 218, 'Minh Mỹ', '842049291', 503500, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:52:13', '0000-00-00', '', 0),
(197, 218, 'Minh Mỹ', '842049291', 734500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933787232235,105.52137767477049', '2024-11-01 23:53:09', '0000-00-00', '', 0),
(198, 218, 'Minh Mỹ', '842049291', 523500, 0, 3, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933,105.521377', '2024-11-03 02:16:45', '0000-00-00', '', 0),
(200, 217, 'Tuấn Bil', '842048281', 683500, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.04359921522936,105.77493494965091', '2024-11-05 15:53:32', '0000-00-00', '241105_849306', 0),
(201, 217, 'Tuấn Bil', '842048281', 217500, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.04359921522936,105.77493494965091', '2024-11-05 16:53:21', '0000-00-00', '241105_524272', 0),
(203, 214, 'Nguyễn Văn Thảo', '832048281', 202500, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043574946077339,105.77498569149479', '2024-11-10 22:29:58', '0000-00-00', '241110_39144', 0),
(204, 213, '213457_Gogihouse_user', '832047271', 314500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933,105.521377', '2024-11-12 02:15:29', '0000-00-00', '', 0),
(205, 213, '213457_Gogihouse_user', '832047271', 265500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933,105.521377', '2024-11-12 10:05:36', '0000-00-00', '', 0),
(206, 213, '213457_Gogihouse_user', '832047271', 753500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933,105.521377', '2024-11-12 11:22:12', '0000-00-00', '', 0),
(207, 213, '213457_Gogihouse_user', '832047271', 817500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.981933,105.521377', '2024-11-12 11:39:00', '0000-00-00', '', 0),
(208, 213, '213457_Gogihouse_user', '832047271', 133000, 0, 4, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043506,105.77495099999999', '2024-11-15 14:31:14', '0000-00-00', '', 0),
(211, 213, '213457_Gogihouse_user', '832047271', 752000, 0, 4, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043497640983288,105.77490157432955', '2024-11-15 20:34:35', '0000-00-00', '', 0),
(212, 213, '213457_Gogihouse_user', '832047271', 84000, 0, 3, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043497640983288,105.77490157432955', '2024-11-15 23:11:01', '0000-00-00', '', 0),
(213, 213, 'Mỹ 1', '382211503', 235500, 0, 4, 'Hưng Lợi, 94100, Ninh Kiều, Cần Thơ, Vietnam', '10.018035369137664,105.76425214417901', '2024-11-23 15:43:45', '0000-00-00', '', 0),
(216, 213, '213985_Gogihouse_user', '832047271', 932000, 0, 4, 'Xã Trường Xuân B, Huyện Thới Lai, Thành phố Cần Thơ, Việt Nam', '9.9817616,105.5206071', '2024-11-26 20:58:43', '0000-00-00', '', 0),
(217, 213, '213985_Gogihouse_user', '832047271', 250000, 0, 3, 'Xã Trường Xuân B, Huyện Thới Lai, Thành phố Cần Thơ, Việt Nam', '9.9817616,105.5206071', '2024-11-26 22:39:12', '0000-00-00', '', 0),
(219, 213, '213985_Gogihouse_user', '832047271', 1537500, 0, 4, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043571300000002,105.7750425', '2024-11-28 15:13:46', '0000-00-00', '241128_219813', 0),
(234, 217, 'Tuấn Bil', '842048281', 83500, 0, 3, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.04357375,105.77503875', '2024-11-28 23:46:10', '0000-00-00', '241128_885514', 0),
(235, 220, 'Mỹ hoàng', '832047271', 1705500, 0, 5, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.026286510729875,105.7688141937158', '2024-11-29 01:24:16', '0000-00-00', '', 0),
(236, 220, 'Mỹ hoàng', '832047271', 844500, 0, 4, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043590666666667,105.77502666666666', '2024-11-29 01:42:23', '0000-00-00', '241129_284618', 0),
(237, 220, 'Mỹ hoàng', '832047271', 484500, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.982097221551067,105.52197403037752', '2025-01-25 14:36:03', '0000-00-00', '', 0),
(238, 192, 'Mỹ Hoàng', '772179990', 504000, 0, 0, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.98209781441415,105.52197646729574', '2025-01-29 11:54:20', '0000-00-00', '', 0),
(244, 192, 'Mỹ Hoàng', '772179990', 415000, 0, 3, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.98209781441415,105.52197646729574', '2025-01-29 12:59:15', '0000-00-00', '', 0),
(245, 192, 'Mỹ Hoàng', '772179990', 1699000, 0, 3, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.98209781441415,105.52197646729574', '2025-01-29 13:03:11', '0000-00-00', '', 0),
(246, 192, 'Mỹ Hoàng', '772179990', 188000, 0, 3, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.98209781441415,105.52197646729574', '2025-01-29 21:08:47', '0000-00-00', '', 0),
(249, 192, 'Mỹ Hoàng', '772179990', 49000, 40000, 5, 'An Phú, 94100, Ninh Kiều, Cần Thơ, Vietnam', '9.98209781441415,105.52197646729574', '2025-01-29 23:42:12', '0000-00-00', '250129_976706', 0),
(250, 223, 'Hoang Mỹ', '832047271', 438000, 40000, 4, 'An Cư, 94100, Ninh Kiều, Cần Thơ, Vietnam', '10.035407740259359,105.7810844874906', '2025-01-30 00:16:39', '0000-00-00', '', 0),
(251, 224, 'Mỹ hoàng', '898044983', 1029000, 40000, 4, 'An Cư, 94100, Ninh Kiều, Cần Thơ, Vietnam', '10.035467465740709,105.78100441428649', '2025-01-30 08:19:22', '0000-00-00', '', 0),
(254, 226, 'Mỹ Hoàng', '832047271', 1324000, 0, 4, 'An Cư, 94100, Ninh Kiều, Cần Thơ, Vietnam', '10.035461959954617,105.78104527281636', '2025-01-31 17:07:32', '0000-00-00', '', 0),
(256, 229, 'Trần Hoàng Mỹ', '832049291', 1444000, 40000, 5, 'An Cư, 94100, Ninh Kiều, Cần Thơ, Vietnam', '10.035444177954048,105.7810653343443', '2025-02-03 00:55:42', '0000-00-00', '', 0),
(257, 230, 'Trần Mỹ', '898044888', 1444000, 40000, 4, 'An Cư, 94100, Ninh Kiều, Cần Thơ, Vietnam', '10.035469530102802,105.78104337755508', '2025-02-03 01:00:54', '0000-00-00', '', 0),
(258, 220, 'Mỹ hoàng', '832047271', 188000, 0, 4, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.982094782754572,105.52198062514677', '2025-02-14 20:18:54', '0000-00-00', '', 0),
(259, 220, 'Mỹ hoàng', '832047271', 845000, 0, 2, 'Xã Trường Xuân B, Thới Lai District, Cần Thơ, Vietnam', '9.982094782754572,105.52198062514677', '2025-02-14 20:20:22', '0000-00-00', '', 0),
(260, 220, 'Mỹ hoàng', '832047271', 548000, 0, 0, 'Ngô Gia Tự, Phường Tân An, Ninh Kiều District, Cần Thơ, 94111, Vietnam', '10.0362,105.788', '2025-02-20 22:31:29', '0000-00-00', '', 0),
(261, 192, 'Mỹ Hoàng', '772179990', 158000, 0, 0, 'Phường Thới Bình, Ninh Kiều District, Cần Thơ, 94108, Vietnam', '10.043351352493522,105.77489003956174', '2025-02-26 12:26:11', '0000-00-00', '', 0),
(262, 238, 'test', '379072619', 415000, 0, 0, 'Ngõ 781 Đường Hồng Hà, Chương Dương Độ, 11000, Hồng Hà, Hanoi, Vietnam', '21.028172989955607,105.86002051080214', '2026-05-09 11:54:49', '0000-00-00', '260509_571516', 0),
(263, 238, 'Test', '379072619', 724000, 0, 0, 'Ngõ 781 Đường Hồng Hà, Chương Dương Độ, 11000, Hồng Hà, Hanoi, Vietnam', '20.960812819011878,105.7962928883444', '2026-05-09 11:57:04', '0000-00-00', '260509_539927', 0),
(264, 238, 'Test', '379072619', 724000, 0, 0, 'Ngõ 781 Đường Hồng Hà, Chương Dương Độ, 11000, Hồng Hà, Hanoi, Vietnam', '20.960812819011878,105.7962928883444', '2026-05-09 11:58:47', '0000-00-00', '', 0),
(265, 238, 'Test', '379072619', 415000, 0, 4, 'Mậu Lương, Kien Hung Ward, Hà Nội, 12100, Vietnam', '20.960765919422297,105.79623850963296', '2026-05-15 22:27:39', '0000-00-00', '', 0),
(266, 238, 'Test', '379072619', 415000, 0, 0, 'Mậu Lương, Kien Hung Ward, Hà Nội, 12100, Vietnam', '20.960765919422297,105.79623850963296', '2026-05-19 21:18:40', '0000-00-00', '260519_76748', 0),
(267, 238, 'Test', '379072619', 229000, 0, 0, 'Mậu Lương, Kien Hung Ward, Hà Nội, 12100, Vietnam', '20.960765919422297,105.79623850963296', '2026-05-19 21:20:42', '0000-00-00', '260519_744420', 0),
(268, 238, 'Test', '379072619', 309000, 0, 0, 'Mậu Lương, Kien Hung Ward, Hà Nội, 12100, Vietnam', '20.960810071073922,105.79623685427595', '2026-05-19 21:22:53', '0000-00-00', '260519_571569', 0),
(269, 238, 'Test', '379072619', 724000, 0, 0, 'Mậu Lương, Kien Hung Ward, Hà Nội, 12100, Vietnam', '20.960810071073922,105.79623685427595', '2026-05-19 21:25:37', '0000-00-00', '260519_561928', 0),
(270, 239, '691_Kma2025_user', '342266343', 504000, 0, 5, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.011881598542246,105.77919310065408', '2026-05-24 07:53:39', '0000-00-00', '260524_153331', 0),
(271, 239, '857_Kma2025_user', '342266343', 733000, 0, 4, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.011881598542246,105.77919310065408', '2026-05-24 07:55:56', '0000-00-00', '260524_497676', 0),
(272, 239, '036_Kma2025_user', '342266343', 748000, 0, 4, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.011881598542246,105.77919310065408', '2026-05-24 08:00:07', '0000-00-00', '260524_655941', 0),
(273, 239, '569_Kma2025_user', '342266343', 168000, 0, 4, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.011881598542246,105.77919310065408', '2026-05-24 08:03:05', '0000-00-00', '', 0),
(274, 239, '628_Kma2025_user', '342266343', 812000, 0, 0, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.01189213654125,105.77918824122709', '2026-05-24 14:21:07', '0000-00-00', '260524_146230', 0),
(275, 239, '628_Kma2025_user', '342266343', 583000, 0, 3, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.01189213654125,105.77918824122709', '2026-05-24 14:22:54', '0000-00-00', '260524_208454', 0),
(276, 239, '628_Kma2025_user', '342266343', 1201000, 0, 3, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.01189213654125,105.77918824122709', '2026-05-24 14:25:06', '0000-00-00', '260524_549866', 0),
(277, 240, 'Test', '123456789', 854000, 0, 4, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.011887070380574,105.7791939539841', '2026-05-31 12:57:14', '0000-00-00', '260531_393546', 0),
(278, 240, 'Test', '123456789', 229000, 0, 4, 'Ngách 77 Ngõ 59 Mễ Trì, Me Tri Ha, Me Tri, Tu Liem Ward, Hà Nội, 10161, Vietnam', '21.011887070380574,105.7791939539841', '2026-05-31 13:20:42', '0000-00-00', '', 0),
(279, 240, 'Test', '123456789', 244000, 0, 0, '3 Ngách 59/77 Mễ Trì, Ngách 59/77 Mễ Trì, P. Từ Liêm, Thành Phố Hà Nội, Việt Nam', '21.012018916056743,105.77925518748044', '2026-05-31 13:49:35', '0000-00-00', '', 0);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `billorder`
--

CREATE TABLE `billorder` (
  `Id` int(11) NOT NULL,
  `Price` varchar(10) NOT NULL,
  `IdTable` int(11) NOT NULL,
  `Status` varchar(100) NOT NULL,
  `Type` int(11) NOT NULL,
  `DATETIME` datetime NOT NULL,
  `Note` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `billorder`
--

INSERT INTO `billorder` (`Id`, `Price`, `IdTable`, `Status`, `Type`, `DATETIME`, `Note`) VALUES
(1, '420120', 2, '1', 30, '2025-02-15 21:33:34', NULL),
(2, '420120', 2, '1', 30, '2025-02-15 22:27:41', NULL),
(3, '420120', 2, '1', 30, '2025-02-20 17:49:46', NULL),
(4, '474120', 1, '1', 31, '2025-02-20 18:23:01', NULL),
(5, '420120', 1, '1', 30, '2026-05-09 15:57:46', NULL),
(6, '474120', 4, '1', 31, '2026-05-25 21:04:20', NULL),
(7, '420120', 1, '1', 30, '2026-05-31 12:40:23', NULL),
(8, '474120', 1, '1', 31, '2026-05-31 12:41:43', NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `card`
--

CREATE TABLE `card` (
  `IdAcc` int(11) NOT NULL,
  `IdProduct` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `card`
--

INSERT INTO `card` (`IdAcc`, `IdProduct`) VALUES
(239, 1),
(239, 2),
(240, 2),
(240, 38),
(239, 43),
(240, 49),
(239, 52),
(239, 59),
(240, 59),
(239, 66),
(240, 74);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `categoris`
--

CREATE TABLE `categoris` (
  `Id` int(11) NOT NULL,
  `Name` varchar(100) NOT NULL,
  `CreatedDateTime` date NOT NULL,
  `CreatedUserId` int(11) NOT NULL,
  `LastModifiedDateTime` date NOT NULL,
  `LastModifiedUserId` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `categoris`
--

INSERT INTO `categoris` (`Id`, `Name`, `CreatedDateTime`, `CreatedUserId`, `LastModifiedDateTime`, `LastModifiedUserId`) VALUES
(1, 'Salad/Khai Vị', '2026-05-05', 1, '2026-05-08', 1),
(3, 'Cơm/Canh/Mỳ', '2026-04-03', 1, '2026-04-09', 1),
(4, 'Thịt Bò', '2026-04-03', 1, '2026-04-09', 1),
(5, 'Thịt Heo', '2026-04-03', 1, '2026-04-08', 1),
(7, 'Lẩu', '2026-04-03', 1, '2026-04-16', 1),
(8, 'Hải Sản', '2024-04-14', 1, '2024-04-14', 1),
(9, 'Tráng Miệng', '2024-04-14', 1, '2024-04-14', 1),
(16, 'Giai khat', '2025-02-14', 1, '2025-02-14', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chat`
--

CREATE TABLE `chat` (
  `Id` int(11) NOT NULL,
  `IdSend` int(11) NOT NULL,
  `IdReceiver` int(11) NOT NULL,
  `time` time(4) NOT NULL,
  `containt` varchar(10000) NOT NULL,
  `Date` date NOT NULL,
  `Status` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `chat`
--

INSERT INTO `chat` (`Id`, `IdSend`, `IdReceiver`, `time`, `containt`, `Date`, `Status`) VALUES
(518, 240, 1, '13:42:00.0000', 'p', '2026-05-31', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chat_history`
--

CREATE TABLE `chat_history` (
  `Id` int(11) NOT NULL,
  `IdUser` int(11) NOT NULL,
  `UserMessage` text NOT NULL,
  `BotResponse` text NOT NULL,
  `Timestamp` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `chat_history`
--

INSERT INTO `chat_history` (`Id`, `IdUser`, `UserMessage`, `BotResponse`, `Timestamp`) VALUES
(37, 240, 'Xin chào', 'Chào bạn! Có điều gì Gogi có thể giúp bạn không ạ?', '2026-05-31 13:16:56'),
(38, 240, 'Đặt bàn', 'Bạn muốn đặt bàn vào ngày và giờ nào ạ? Và bạn muốn đặt bàn cho bao nhiêu người?', '2026-05-31 13:17:17'),
(39, 240, 'gọi vào số điện thoại nào?', 'Bạn có thể gọi vào số điện thoại của nhà hàng Gogi để đặt bàn trước: 0379072619. Chúc bạn có một bữa ăn ngon miệng tại Gogi!', '2026-05-31 13:17:41'),
(40, 240, 'Giao hàng:', 'Nhà hàng Gogi có dịch vụ giao hàng trong bán kính 5km. Phí giao hàng sẽ phụ thuộc vào khoảng cách, từ 15.000đ đến 30.000đ. Bạn có thể đặt giao hàng bằng cách gọi đến số điện thoại 0379072619. Chúc bạn có một bữa ăn ngon lành tại nhà!', '2026-05-31 13:18:05'),
(41, 240, 'mon nao ban chay nhat', 'Món bán chạy nhất hiện tại tại nhà hàng Gogi là \"Sườn non bò Mỹ tươi/ Obathan/gabi\" thuộc danh mục món ăn, giá 439,000đ. Đã có 1000 phần được bán ra. Bạn có thể thử món này khi đến nhà hàng nhé!', '2026-05-31 13:18:25'),
(42, 240, 'Tôm bán chạy', 'Món tôm nướng Gogi (ALC) là một trong những món bán chạy tại nhà hàng Gogi. Món này có giá 229,000đ và đã bán được 1002 phần. Nếu bạn thích tôm, bạn có thể thử món này khi đến nhà hàng nhé!', '2026-05-31 13:22:32'),
(43, 240, 'Tôm bán chạy', 'Xin lỗi vì sự nhầm lẫn trước đó. Món tôm bán chạy nhất tại nhà hàng Gogi là \"Tôm nướng Gogi (ALC)\" thuộc danh mục món ăn, có giá 229,000đ và đã bán được 1003 phần. Đây là một lựa chọn tuyệt vời nếu bạn thích tôm. Chúc bạn có một bữa ăn ngon miệng tại Gogi!', '2026-05-31 13:24:32'),
(44, 240, 'còn bao nhiêu bàn trống', 'Hiện tại, nhà hàng Gogi còn 5 bàn trống, bao gồm:\n1. Bàn Số 10\n2. Bàn Số 12\n3. Bàn Số 11\n4. Bàn Số 3\n5. Bàn Số 4\n\nBạn có thể đặt bàn trước bằng cách gọi đến số điện thoại 0379072619. Chúc bạn có một trải nghiệm ẩm thực tuyệt vời tại Gogi!', '2026-05-31 13:27:55'),
(45, 240, 'xin chào', 'Xin chào! Có điều gì tôi có thể giúp bạn hôm nay không? Hãy đặt câu hỏi hoặc yêu cầu của bạn, tôi sẽ cố gắng hỗ trợ bạn.', '2026-05-31 13:44:17'),
(46, 240, 'món nào ngon', 'Món \"Sườn non bò Mỹ tươi/ Obathan/gabi\" và \"Tôm nướng Gogi (ALC)\" là hai món được khách hàng yêu thích và bán chạy tại nhà hàng Gogi. Bạn có thể thử một trong hai món này để trải nghiệm hương vị đặc biệt của nhà hàng. Chúc bạn có bữa ăn ngon miệng!', '2026-05-31 13:44:30'),
(47, 240, 'mấy giờ mở cửa', 'Nhà hàng Gogi mở cửa từ 10:00 sáng đến 22:00 tối tất cả các ngày trong tuần. Bạn có thể đến thưởng thức các món ngon tại nhà hàng trong khoảng thời gian này. Nếu có bất kỳ câu hỏi nào khác, đừng ngần ngại hỏi tôi nhé!', '2026-05-31 13:44:45'),
(48, 240, 'có cái khác ngon k', 'Ngoài các món đã được đề cập trước đó, bạn cũng có thể thử món \"Kem tươi vị Kiwi\" hoặc \"Panna Cotta vị Kiwi\" trong danh mục Tráng Miệng. Đây là những lựa chọn ngọt ngào và hấp dẫn để kết thúc bữa ăn tại nhà hàng Gogi. Chúc bạn có một trải nghiệm ẩm thực thú vị!', '2026-05-31 22:46:42');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `comment`
--

CREATE TABLE `comment` (
  `Id` int(11) NOT NULL,
  `Containt` varchar(1000) NOT NULL,
  `RepComment` varchar(10000) NOT NULL,
  `Star` int(11) NOT NULL,
  `IdProduct` int(11) NOT NULL,
  `IdAcc` int(11) NOT NULL,
  `IdBill` int(11) NOT NULL,
  `CreatedAt` datetime DEFAULT current_timestamp(),
  `UpdatedAt` datetime DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `comment`
--

INSERT INTO `comment` (`Id`, `Containt`, `RepComment`, `Star`, `IdProduct`, `IdAcc`, `IdBill`, `CreatedAt`, `UpdatedAt`) VALUES
(172, 'kha ngon', '', 5, 1, 239, 271, '2026-05-24 07:59:29', NULL),
(173, 'cung dc', 'cam on\n', 4, 1, 239, 272, '2026-05-24 08:01:53', '2026-05-24 08:43:15'),
(174, 'tam dc', '', 5, 2, 239, 272, '2026-05-24 08:02:00', NULL),
(175, 'kha ngon', '', 5, 59, 239, 272, '2026-05-24 08:02:06', NULL),
(176, 'an tam dc', '', 5, 66, 239, 272, '2026-05-24 08:02:15', NULL),
(177, 'kha ngon', 'cam on da goi mon', 5, 43, 239, 273, '2026-05-24 08:03:30', '2026-05-24 08:03:45'),
(178, 'cx tam tam', 'cam on da goi mon', 5, 1, 239, 273, '2026-05-24 08:03:32', '2026-05-24 08:03:47'),
(179, 'aa', '', 5, 59, 240, 278, '2026-05-31 13:21:07', NULL),
(180, 'hhee', '', 5, 2, 240, 277, '2026-05-31 13:50:17', NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `detailbill`
--

CREATE TABLE `detailbill` (
  `Id` int(11) NOT NULL,
  `IdBIll` int(11) NOT NULL,
  `IdProduct` int(11) NOT NULL,
  `Price` int(11) NOT NULL,
  `Note` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `detailbill`
--

INSERT INTO `detailbill` (`Id`, `IdBIll`, `IdProduct`, `Price`, `Note`) VALUES
(10, 165, 3, 239000, ''),
(11, 165, 6, 79000, ''),
(12, 165, 7, 69000, ''),
(13, 166, 38, 439000, ''),
(14, 167, 85, 69000, ''),
(15, 167, 84, 69000, ''),
(16, 167, 31, 789000, ''),
(17, 168, 49, 99000, ''),
(18, 168, 71, 15000, ''),
(19, 168, 84, 69000, ''),
(20, 169, 36, 719000, ''),
(21, 180, 51, 109000, ''),
(22, 186, 77, 129000, ''),
(23, 187, 51, 109000, NULL),
(24, 188, 36, 719000, NULL),
(25, 189, 99, 129000, NULL),
(27, 189, 58, 15000, NULL),
(28, 189, 53, 35000, NULL),
(29, 190, 36, 719000, NULL),
(30, 190, 31, 789000, NULL),
(31, 190, 85, 69000, NULL),
(32, 190, 84, 69000, NULL),
(33, 191, 66, 15000, NULL),
(34, 191, 7, 69000, NULL),
(35, 191, 43, 79000, NULL),
(37, 192, 53, 35000, NULL),
(38, 193, 72, 15000, NULL),
(39, 193, 67, 15000, NULL),
(40, 193, 7, 69000, NULL),
(41, 193, 8, 109000, NULL),
(42, 194, 31, 789000, NULL),
(43, 194, 26, 449000, NULL),
(44, 194, 38, 439000, NULL),
(45, 194, 67, 15000, NULL),
(46, 194, 85, 69000, NULL),
(47, 194, 77, 129000, NULL),
(48, 195, 8, 109000, NULL),
(49, 195, 9, 129000, NULL),
(50, 196, 41, 109000, NULL),
(51, 196, 87, 129000, NULL),
(52, 196, 14, 99000, NULL),
(53, 197, 99, 129000, NULL),
(54, 197, 53, 35000, NULL),
(55, 197, 52, 389000, NULL),
(56, 197, 71, 15000, NULL),
(57, 198, 9, 258000, NULL),
(58, 198, 14, 99000, NULL),
(59, 200, 36, 719000, 'Hú hú'),
(60, 201, 67, 15000, NULL),
(61, 201, 77, 129000, NULL),
(62, 201, 85, 69000, NULL),
(63, 161, 36, 719000, NULL),
(64, 161, 84, 69000, NULL),
(65, 203, 85, 69000, NULL),
(66, 203, 77, 129000, 'Hi'),
(67, 204, 41, 109000, '11'),
(68, 204, 6, 79000, NULL),
(69, 205, 49, 99000, NULL),
(70, 206, 52, 389000, 'Ghi chú'),
(71, 206, 41, 109000, NULL),
(72, 206, 19, 129000, NULL),
(73, 207, 45, 158000, 'Ghi chú'),
(74, 207, 70, 15000, NULL),
(75, 207, 99, 129000, NULL),
(76, 207, 52, 389000, NULL),
(77, 208, 45, 79000, NULL),
(78, 208, 5, 79000, NULL),
(79, 211, 15, 379000, NULL),
(80, 211, 16, 398000, NULL),
(81, 212, 7, 69000, '123'),
(82, 213, 7, 69000, NULL),
(89, 216, 4, 717000, '123'),
(90, 216, 7, 69000, 'Ghi chú'),
(91, 216, 66, 15000, '123'),
(92, 217, 45, 79000, NULL),
(95, 219, 1, 89000, '123'),
(96, 219, 2, 1245000, '123'),
(97, 219, 4, 239000, '123'),
(113, 149, 8, 109000, NULL),
(114, 147, 13, 79000, NULL),
(115, 148, 31, 789000, NULL),
(116, 234, 13, 79000, NULL),
(117, 235, 4, 956000, 'Ghi chú'),
(118, 235, 6, 158000, 'Ghi chú'),
(119, 235, 41, 109000, NULL),
(120, 235, 52, 389000, NULL),
(121, 235, 99, 129000, NULL),
(122, 236, 4, 717000, 'Ghi chú'),
(123, 236, 6, 79000, '123'),
(124, 236, 67, 15000, NULL),
(125, 236, 84, 69000, NULL),
(126, 237, 4, 239000, NULL),
(127, 237, 6, 79000, NULL),
(128, 238, 1, 89000, NULL),
(129, 238, 2, 415000, NULL),
(138, 244, 2, 415000, NULL),
(139, 245, 16, 199000, NULL),
(140, 245, 28, 1500000, NULL),
(141, 246, 14, 99000, NULL),
(142, 246, 1, 89000, NULL),
(145, 249, 1, 89000, NULL),
(146, 250, 4, 478000, NULL),
(147, 251, 2, 830000, NULL),
(148, 251, 4, 239000, NULL),
(153, 254, 2, 1245000, NULL),
(154, 254, 43, 79000, NULL),
(157, 256, 2, 1245000, NULL),
(158, 256, 4, 239000, NULL),
(159, 257, 2, 1245000, NULL),
(160, 257, 4, 239000, NULL),
(161, 258, 45, 79000, NULL),
(162, 258, 41, 109000, NULL),
(163, 259, 38, 439000, NULL),
(164, 259, 41, 327000, NULL),
(165, 259, 45, 79000, NULL),
(166, 260, 38, 439000, NULL),
(167, 260, 41, 109000, NULL),
(168, 261, 1, 89000, NULL),
(169, 261, 7, 69000, NULL),
(170, 262, 2, 415000, NULL),
(172, 263, 2, 415000, NULL),
(173, 264, 2, 415000, NULL),
(175, 265, 2, 415000, NULL),
(176, 266, 2, 415000, NULL),
(177, 267, 59, 229000, NULL),
(180, 269, 2, 415000, NULL),
(181, 270, 1, 89000, NULL),
(182, 270, 2, 415000, NULL),
(183, 271, 1, 89000, NULL),
(184, 271, 2, 415000, NULL),
(185, 271, 59, 229000, NULL),
(186, 272, 1, 89000, NULL),
(187, 272, 2, 415000, NULL),
(188, 272, 59, 229000, NULL),
(189, 272, 66, 15000, NULL),
(190, 273, 43, 79000, NULL),
(191, 273, 1, 89000, NULL),
(192, 274, 1, 89000, NULL),
(193, 274, 2, 415000, NULL),
(194, 274, 43, 79000, NULL),
(195, 274, 59, 229000, NULL),
(196, 275, 1, 89000, NULL),
(197, 275, 2, 415000, NULL),
(198, 275, 43, 79000, NULL),
(199, 276, 1, 89000, NULL),
(200, 276, 2, 415000, NULL),
(201, 276, 43, 79000, NULL),
(202, 276, 59, 229000, NULL),
(203, 276, 52, 389000, NULL),
(204, 277, 2, 415000, NULL),
(205, 277, 38, 439000, NULL),
(206, 278, 59, 229000, NULL),
(207, 279, 59, 229000, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `detailbillorder`
--

CREATE TABLE `detailbillorder` (
  `Id` int(11) NOT NULL,
  `IdBill` int(11) NOT NULL,
  `IdProduct` int(11) NOT NULL,
  `Quantity` int(11) NOT NULL,
  `Price` int(11) NOT NULL,
  `Status` int(11) NOT NULL,
  `note` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `detailbillorder`
--

INSERT INTO `detailbillorder` (`Id`, `IdBill`, `IdProduct`, `Quantity`, `Price`, `Status`, `note`) VALUES
(1, 1, 75, 1, 0, 1, NULL),
(2, 1, 70, 1, 0, 2, NULL),
(3, 1, 68, 1, 0, 1, NULL),
(4, 1, 4, 1, 0, 1, NULL),
(5, 2, 55, 1, 0, 1, NULL),
(6, 2, 11, 1, 0, 1, NULL),
(7, 3, 11, 1, 0, 1, NULL),
(8, 3, 13, 2, 0, 1, NULL),
(9, 3, 14, 1, 0, 2, NULL),
(10, 3, 84, 1, 0, 1, NULL),
(11, 3, 53, 1, 0, 1, NULL),
(12, 4, 6, 2, 0, 1, 'hihu'),
(13, 4, 7, 1, 0, 1, NULL),
(14, 4, 8, 1, 0, 2, NULL),
(15, 5, 11, 1, 0, 0, NULL),
(16, 5, 13, 1, 0, 0, NULL),
(17, 6, 81, 1, 0, 1, NULL),
(18, 6, 87, 1, 0, 2, NULL),
(19, 6, 2, 1, 0, 1, NULL),
(20, 6, 4, 1, 0, 2, NULL),
(21, 7, 4, 1, 0, 1, NULL),
(22, 7, 11, 1, 0, 2, NULL),
(23, 8, 2, 1, 0, 1, NULL),
(24, 8, 4, 1, 0, 2, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `detailproducts`
--

CREATE TABLE `detailproducts` (
  `Id` int(11) NOT NULL,
  `IdType` int(11) NOT NULL,
  `IdProduct` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `detailproducts`
--

INSERT INTO `detailproducts` (`Id`, `IdType`, `IdProduct`) VALUES
(1, 30, 11),
(2, 30, 13),
(3, 30, 14),
(4, 30, 84),
(5, 30, 85),
(6, 30, 6),
(7, 30, 4),
(8, 30, 18),
(9, 30, 23),
(10, 30, 34),
(11, 30, 95),
(12, 30, 76),
(13, 30, 77),
(14, 30, 83),
(15, 30, 87),
(16, 30, 88),
(17, 30, 89),
(18, 30, 61),
(19, 30, 59),
(20, 30, 98),
(21, 30, 99),
(22, 30, 53),
(23, 30, 54),
(24, 30, 55),
(25, 30, 57),
(26, 30, 58),
(27, 30, 65),
(28, 30, 66),
(29, 30, 68),
(30, 30, 70),
(31, 30, 75),
(32, 30, 72),
(33, 31, 6),
(34, 31, 7),
(35, 31, 8),
(36, 31, 9),
(37, 31, 10),
(38, 31, 13),
(39, 31, 14),
(40, 31, 84),
(41, 31, 85),
(42, 31, 2),
(43, 31, 4),
(44, 31, 15),
(45, 31, 17),
(46, 31, 21),
(47, 31, 23),
(48, 31, 77),
(49, 31, 92),
(50, 31, 95),
(51, 31, 39),
(52, 31, 40),
(53, 31, 42),
(54, 31, 81),
(55, 31, 82),
(56, 31, 87),
(57, 31, 59),
(58, 31, 60),
(59, 31, 61),
(60, 31, 63),
(61, 31, 90),
(62, 31, 99),
(63, 31, 52),
(64, 31, 53),
(65, 31, 54),
(66, 31, 55),
(68, 31, 57),
(69, 31, 58),
(70, 31, 64),
(71, 31, 67),
(72, 31, 69),
(73, 31, 70),
(74, 31, 75),
(75, 31, 73),
(87, 51, 119);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `detailtypes`
--

CREATE TABLE `detailtypes` (
  `IdType` int(11) NOT NULL,
  `IdCategoris` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `detailtypes`
--

INSERT INTO `detailtypes` (`IdType`, `IdCategoris`) VALUES
(30, 4),
(30, 5),
(30, 7),
(30, 8),
(30, 9),
(31, 1),
(31, 4),
(31, 5),
(31, 8),
(31, 7),
(31, 9),
(30, 1),
(51, 16);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `historyacc`
--

CREATE TABLE `historyacc` (
  `Id` int(11) NOT NULL,
  `IdAcc` int(11) NOT NULL,
  `IdProduct` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `historyacc`
--

INSERT INTO `historyacc` (`Id`, `IdAcc`, `IdProduct`) VALUES
(83, 239, 10),
(84, 239, 11),
(85, 239, 4),
(86, 239, 18),
(87, 240, 74);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `imgbody`
--

CREATE TABLE `imgbody` (
  `Img` varchar(1000) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `imgbody`
--

INSERT INTO `imgbody` (`Img`) VALUES
('ytb1.jpg'),
('ytb4.jpg'),
('ytb3.jpg'),
('SlQR9iu09bQ'),
('ytb1.jpg'),
('ytb4.jpg'),
('ytb3.jpg'),
('SlQR9iu09bQ');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `menu`
--

CREATE TABLE `menu` (
  `Id` int(11) NOT NULL,
  `Name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `menu`
--

INSERT INTO `menu` (`Id`, `Name`) VALUES
(1, 'Gọi Món'),
(2, 'Buffet');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `products`
--

CREATE TABLE `products` (
  `Id` int(11) NOT NULL,
  `Name` varchar(100) NOT NULL,
  `Price` int(11) NOT NULL,
  `Img` varchar(100) NOT NULL,
  `Dsription` varchar(1000) NOT NULL,
  `IdCategoris` int(11) NOT NULL,
  `Sales` int(11) NOT NULL,
  `Visible` tinyint(1) NOT NULL,
  `CreatedDateTime` date NOT NULL,
  `CreatedUserId` int(11) NOT NULL,
  `LastModifiedDateTime` date NOT NULL,
  `LastModifiedUserId` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `products`
--

INSERT INTO `products` (`Id`, `Name`, `Price`, `Img`, `Dsription`, `IdCategoris`, `Sales`, `Visible`, `CreatedDateTime`, `CreatedUserId`, `LastModifiedDateTime`, `LastModifiedUserId`) VALUES
(1, 'Salad Cá Hồi', 89000, '2024915155414_60017509_saladtom_1_sp.png', 'Salad', 1, 11, 1, '2024-04-10', 1, '2024-04-10', 1),
(2, 'Sườn Non Bò Mỹ Sốt Obathan', 415000, '60010612_Gau_bo_sot_mat_ong_200_1.png', 'Thịt Bò Được Nhập 100% Từ Mỹ', 4, 33, 1, '2024-04-12', 1, '2024-04-12', 1),
(3, 'Sườn Non Bò Mỹ LA Sốt Galbi 150gr', 239000, 'tb3-removebg-preview.png', 'hihi', 4, 13, 0, '2024-04-12', 1, '2024-04-12', 1),
(4, 'Sườn Non Bò Mỹ LA Sốt Galbi 150gr', 239000, '60000040_ba_chi_bo_my_sot_mat_ong_1_1.png', 'ádasdsadsda', 4, 24, 1, '2024-04-12', 1, '2024-04-12', 1),
(5, 'Salad mùa xuân', 79000, '60018682_Salad_mua_xuan_1.png', 'hihi', 1, 4, 1, '2024-04-13', 1, '2024-04-13', 1),
(6, 'Há cảo truyền thống Hàn Quốc', 79000, '60000131_ha_cao_tt_1.png', 'Há Cạo Hàn Quốc', 1, 8, 1, '2024-04-13', 1, '2024-04-13', 1),
(7, 'Set kimbap (ALC)', 69000, '60000127_kimbap_chien_1.png', 'Kimbap', 1, 7, 1, '2024-04-13', 1, '2024-04-13', 1),
(8, 'Toboki xào hải sản', 109000, '60000147_Tokboki_xao_hai_san_1.png', '213123', 1, 7, 1, '2024-04-13', 1, '2024-04-13', 1),
(9, 'Bánh Xèo Hải Sản', 129000, '60001728_banh_xeo_hai_san_1.png', 'Bánh Hải Sản', 1, 2, 0, '2024-04-13', 1, '2024-04-13', 1),
(10, 'Nấm nướng', 19000, '60000057_nam_alc_1_1.png', 'Nắm', 1, 2, 1, '2024-04-13', 1, '2024-04-13', 1),
(11, 'Salad hành paro', 69000, '60000020_Salad_hanh_paro_1.png', 'Salad Rau Củ', 1, 0, 1, '2024-04-13', 1, '2024-04-13', 1),
(13, 'Salad cá ngừ (ALC)', 79000, '60018681_saladcangu_1_1.png', 'Cá Ngừ ALC', 1, 1, 1, '2024-04-17', 1, '2024-04-17', 1),
(14, 'Salad Hoa Quả', 99000, '60018681_saladhoaqua_1_1.png', 'Salad Hoa quả', 1, 3, 1, '2024-04-17', 1, '2024-04-17', 1),
(15, 'Diềm bụng bò Mỹ/ Canada Tươi/ sốt OBT 200g', 379000, '60010635_diem_bung_tuoi_200_1.png', 'Thịt bò', 4, 2, 0, '2024-04-17', 1, '2024-04-17', 1),
(16, 'Diềm bụng bò Mỹ/ Canada Tươi/ sốt OBT 100g', 199000, '60010634_diem_bung_tuoi_100_1.png', 'Thịt Bò', 4, 6, 1, '2024-04-17', 1, '2024-04-17', 1),
(17, 'Sườn non bò Mỹ hảo hạng tươi 200g', 449000, '60010608_suon_hh_obathan_100_1.png', 'Thịt Bò', 4, 15, 1, '2024-04-17', 1, '2024-04-17', 1),
(18, 'Sườn non bò Mỹ hảo hạng tươi 100g', 219000, '60010632_suon_hh_100_1.png', 'Thịt Bò Mỹ', 4, 1, 1, '2024-04-17', 1, '2024-04-17', 1),
(19, 'Rẻ sườn Hoàng đế tươi/ sốt Obathan ALC 100g', 129000, '60010623_de_suon_obathan_100_1.png', 'Thịt Bò Mỹ', 4, 7, 0, '2024-04-17', 1, '2024-04-17', 1),
(21, 'Ba chỉ bò xốt Obathan 100g(ALC)', 79000, '60010621_ba_chi_obathan_100_1.png', 'Ba chỉ', 4, 6, 1, '2024-04-17', 1, '2024-04-17', 1),
(23, 'Ba chỉ bò Mỹ ướp xốt mật ong 100g', 79000, '60010613_Ba_chi_bo_mat_ong_100g_1.png', 'Ba Chỉ', 4, 1, 1, '2024-04-17', 1, '2024-04-17', 1),
(24, 'Gầu bò Mỹ xốt mật ong 200g (ALC)', 169000, '60010612_Gau_bo_sot_mat_ong_200_1.png', 'Bò Mỹ', 4, 7, 0, '2024-04-17', 1, '2024-04-17', 1),
(26, 'Sườn bò hảo hạng xốt Obanthan 200g', 449000, '60010609_suon_hh_obathan_200_1.png', 'Bò Mỹ', 4, 11, 1, '2024-04-17', 1, '2024-04-17', 1),
(28, 'Sườn bò Tomahawk 700g', 1500000, '60010470_Tomahawk_1.png', 'Sường Bò', 4, 18, 1, '2024-04-17', 1, '2024-04-17', 1),
(30, 'Thăn ngoại bò mát 300g', 597000, '60009106_than_ngoai_bo_mat_1.png', 'Thăn Bò', 4, 7, 1, '2024-04-17', 1, '2024-04-17', 1),
(31, 'Thăn lưng bò mát 300g', 789000, '60009105_than_lung_bo_mat_1.png', 'Thăn Bò', 4, 32, 1, '2024-04-17', 1, '2024-04-17', 1),
(34, 'Thăn lưng bò mát 150g', 409000, '60008932_than_lung_bo_mat_150_1.png', 'Thăng Lưng Bò', 4, 30, 1, '2024-04-17', 1, '2024-04-17', 1),
(36, 'Sườn đế vương sốt Galbi / obathan', 719000, '60000077_Suon_de_vuong_galbi_1.png', 'Sườn Đế Vương', 4, 10, 1, '2024-04-17', 1, '2024-04-17', 1),
(38, 'Sườn non bò Mỹ tươi/ Obathan/gabi', 439000, '60000076_suon_la_xot_obathan_1.png', 'Thịt bò nướng Gogi là món ăn truyền thống của Hàn Quốc, với thịt bò tẩm gia vị đậm đà như nước tương, tỏi, hành và đường, sau đó được nướng trên than hoa hoặc bếp nướng điện cho vẻ ngoài giòn rụm và bên trong vẫn giữ được độ mềm, ngậy và thơm lừng. Món ăn này thường được ăn cuốn cùng với rau sống và các gia vị như nước tương hoặc tương ớt.', 4, 1000, 1, '2024-04-17', 1, '2024-04-17', 1),
(39, 'Sườn heo gabi', 139000, '60000137_suon_heo_galbi_1.png', 'Sườn Heo', 5, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(40, 'Má heo Mỹ tươi/sốt obathan', 149000, '60000080_ma_heo_obathan_1.png', 'Sườn Heo', 5, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(41, 'Má heo Mỹ tươi/Sốt obathan', 109000, '60000046_nac_vai_cay_1_1.png', 'Má heo Mỹ tươi với sốt obathan gogi là một món ăn truyền thống của Hàn Quốc. Thịt lợn được ướp gia vị đậm đà, xào cùng với sốt obathan gogi cân bằng ngọt, mặn và cay. Món ăn này thường được ăn kèm với cơm trắng hoặc rau sống để tạo nên một bữa ăn hoàn chỉnh.', 5, 1001, 1, '2024-04-17', 1, '2024-04-17', 1),
(42, 'Sườn heo Mỹ sốt Obathan ALC', 149000, '60000031_Suon_heo_sot_Gabil_1_1.png', 'Sườn Heo', 5, 1, 1, '2024-04-17', 1, '2024-04-17', 1),
(43, 'Mỳ tương đen', 79000, '60017526_mituongden_1_1.png', 'Mì', 3, 5, 1, '2024-04-17', 1, '2024-04-17', 1),
(44, 'Miến xào', 79000, '60017524_mienxao_1_1.png', 'Mì', 3, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(45, 'Cơm rang kim chi (ALC)', 79000, '60013787_comrang_kimchi-min_1_1.png', 'Cơm', 3, 7, 1, '2024-04-17', 1, '2024-04-17', 1),
(46, 'Canh lòng bò', 250000, '60010807_canh_long_bo_1.png', 'Canh', 3, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(48, 'Canh rong biển thịt', 109000, '60000100_Canh_rong_bien_thit_1.png', 'Canh', 3, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(49, 'Canh kim chi', 99000, '60003801_Canh_kim_chi_1.png', 'Canh Kim Chi là món canh truyền thống của Hàn Quốc, mang hương vị đặc trưng của kim chi chua cay, kết hợp cùng các nguyên liệu tươi ngon khác. Lớp nước canh trong veo được nêm nếm vừa vặn, tôn lên vị chua của kim chi và vị ngọt tự nhiên của các thành phần khác như tôm, thịt, nấm và rau củ. Sự hòa quyện của những hương vị này tạo nên một món canh đầy dinh dưỡng và hấp dẫn, vừa ấm áp dễ uống lại vừa kích thích vị giác. Canh Kim Chi là một lựa chọn hoàn hảo để bắt đầu hoặc kết thúc bữa ăn truyền thống Hàn Quốc.', 3, 999, 1, '2024-04-17', 1, '2024-04-17', 1),
(50, 'Cơm Hàn Quốc', 10000, '60015556_Com_HQ_BF_1.png', 'Cơm', 3, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(51, 'Cơm bát đá nóng', 109000, '60000086_com_bat_da_1_1.png', 'Cơm', 3, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(52, 'Lẩu dê', 389000, '60017527_laude_1.png', 'Lẩu Dê', 7, 3, 1, '2024-04-17', 1, '2024-04-17', 1),
(53, 'Rau lẩu', 35000, '60000118_Dia_rau_lau_1.png', 'Rau', 7, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(54, 'Lẩu quân đội (ALC)', 309000, '60000088_lau_quan_doi_1_1.png', 'Lẩu Quân Đội', 7, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(55, 'Lẩu kim chi ', 299000, '60000115_Lau_Kimchi_1.png', 'Lẩu Kim Chi Hàn', 7, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(57, 'Miến Hàn Quốc', 40000, '60018684_Mien_HQ_1.png', 'Miếng', 7, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(58, 'Mỳ Hàn Quốc', 15000, '60018683_my_HQ_1.png', 'Mỳ', 7, 1, 1, '2024-04-17', 1, '2024-04-17', 1),
(59, 'Tôm nướng Gogi (ALC)', 229000, '60012739_tom_alc_1.png', 'Tôm Nướng Gogi là một món ăn hấp dẫn trong ẩm thực Hàn Quốc, kết hợp hương vị ngọt của tôm với vị cay, thơm của nước sốt gogi. Những con tôm tươi ngon được nướng vàng ươm trên ngọn lửa, tạo ra lớp vỏ giòn bên ngoài và thịt tôm mềm ngọt bên trong. Món ăn được chan đều nước sốt gogi chua cay, mang lại sự hoà quyện đầy thú vị giữa các hương vị. Tôm Nướng Gogi thường được thưởng thức cùng các món ăn khác như cơm, rau sống và kim chi, tạo nên một bữa ăn Hàn Quốc đậm đà và đầy hấp dẫn.', 8, 1003, 1, '2024-04-17', 1, '2024-04-17', 1),
(60, 'Cá hồi (ALC)', 179000, '60011468_ca_hoi_1.png', 'Cà hồi', 8, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(61, 'Cá chình Hàn Quốc', 195000, '60009650_ca_chinh_1.png', 'Cà Chình', 8, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(62, 'Bào ngư ALC', 309000, '60008388_bao_ngu_1.png', 'Bào Ngư', 8, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(63, 'Cá mút đá', 149000, '60000056_Ca_mut_da_1_1.png', 'Cá mút', 8, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(64, 'Kem Caramen Flan cake', 15000, '60000165_Caramel_1_1.png', 'Bánh Flan', 9, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(65, 'Mochi socola (ALC)', 15000, '60011519_mochi_socola_1_1.png', 'Kem', 9, 5, 0, '2024-04-17', 1, '2024-04-17', 1),
(66, 'Mochi trà xanh ALC', 15000, '60007832_mochi_tra_xanh_1_1.png', 'Kem', 9, 7, 0, '2024-04-17', 1, '2024-04-17', 1),
(67, 'Kem tươi vị sữa chua ( ALC)', 15000, '60000155_kem_sua_chua_1_1.png', 'Kem Tươi', 9, 6, 1, '2024-04-17', 1, '2024-04-17', 1),
(68, 'Kem tươi vị Kiwi (ALC)', 15000, '60000189_kem_kiwi_1_1.png', 'Kem Tươi', 9, 5, 1, '2024-04-17', 1, '2024-04-17', 1),
(69, 'Kem tươi vị Berries (ALC)', 15000, '60000188_kem_berries_1_1.png', 'Kem Tươi', 9, 3, 1, '2024-04-17', 1, '2024-04-17', 1),
(70, 'Kem tươi vị Yuzu (ALC)', 15000, '60000187_kem_yuzu_1_1.png', 'Kem Tươi', 9, 6, 1, '2024-04-17', 1, '2024-04-17', 1),
(71, 'Panacota vị Yuzu(gọi món)', 15000, '60000183_pannacottayuzu_1_1.png', 'Panna Cotta', 9, 3, 1, '2024-04-17', 1, '2024-04-17', 1),
(72, 'Panna Cotta vị Berries (ALC)', 15000, '60000182_pannacottaberries_1_1.png', 'Panna Cotta là món tráng miệng Ý truyền thống với kết cấu kem mềm mại và thanh thoát. Phiên bản này kết hợp lớp kem Panna Cotta được làm nhẹ nhàng với sự ngọt ngào và hương thơm của các loại quả Berries tươi như dâu tây, mâm xôi và nam việt quất. Sự cân bằng hoàn hảo giữa vị ngọt thanh và vị chua nhẹ, cùng với kết cấu tan trong miệng, tạo nên một món tráng miệng tuyệt vời để kết thúc bữa ăn với hương vị tươi mới và đầy cuốn hút.', 9, 999, 1, '2024-04-17', 1, '2024-04-17', 1),
(73, 'Panna Cotta vị Kiwi (ALC)', 15000, '60000167_pannacottakiwi_1_1.png', 'Panna Cotta', 9, 1, 1, '2024-04-17', 1, '2024-04-17', 1),
(74, 'Kem tươi vị Chocolate', 15000, '60000154_kem_scl_1_1.png', 'Kem Tươi', 9, 2, 1, '2024-04-17', 1, '2024-04-17', 1),
(75, 'Panna Cotta vị Cam (ALC)', 15000, '60000166_pannacottacam_1_1.png', 'Panna Cotta', 9, 2, 1, '2024-04-17', 1, '2024-04-17', 1),
(76, 'Ba chỉ bò Mỹ ướp sốt mật ong', 129000, '60000040_ba_chi_bo_my_sot_mat_ong_1_1.png', 'Ba Chỉ Bò', 4, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(77, 'Ba chỉ bò cuộn', 129000, '60000927_ba_chi_bo_cuon_1.png', 'Ba Chỉ Bò', 4, 3, 1, '2024-04-17', 1, '2024-04-17', 1),
(79, 'Gầu bò Mỹ ướp sốt mật ong', 129000, '60000039_Gau_bo_My_sot_mat_ong_1_1.png', 'Gầu Bò', 4, 2, 0, '2024-04-17', 1, '2024-04-17', 1),
(81, 'Ba chi heo tươi', 129000, '60000037_Ba_chi_heo_tuoi_1_1.png', 'Ba chỉ heo', 5, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(82, 'Thịt heo đặc biệt', 129000, '60000030_thit_heo_dac_biet_1_1.png', 'Thịt heo', 5, 0, 1, '2024-04-17', 1, '2024-04-17', 1),
(83, 'Nạc vai heo sốt cay', 129000, '60018693_nacheosot_1.png', 'Thịt heo', 5, 0, 0, '2024-04-17', 1, '2024-04-17', 1),
(84, 'Salad tổng hợp', 69000, '60000019_salad_tong_hop_1_1.png', 'Salad', 1, 4, 0, '2024-04-18', 1, '2024-04-18', 1),
(85, 'Salad cải bó xôi', 69000, '60000016_Salad_cai_bo_xoi_1_1.png', 'Salad cải bó xôi là một món ăn gồm những chiếc lá cải bó xôi tươi xanh mướt, được trộn với các nguyên liệu như thịt bò, hành tây, tỏi, nước tương và gia vị. Các thành phần này thường được nướng lên để tạo ra hương vị đậm đà, ngọt bùi. Khi ăn, salad được cuốn cùng với các loại rau sống như xà lách, rau mùi và chan thêm nước sốt đặc trưng. Sự kết hợp giữa vị ngọt của thịt nướng, vị chua của nước sốt và sự giòn mềm của các loại rau tạo nên một món ăn đầy hương vị và cân bằng dinh dưỡng.', 1, 1001, 0, '2024-04-18', 1, '2024-04-18', 1),
(87, 'Sườn heo sốt cay BF', 129000, '60000034_Suon_heo_sot_cay_1_1.png', 'Sườn heo', 5, 0, 1, '2024-04-18', 1, '2024-04-18', 1),
(88, 'Thịt heo đặc biệt sốt cay', 129000, '60018691_thitheodacbietsotcay_1.png', 'Thịt Heo', 5, 0, 0, '2024-04-18', 1, '2024-04-18', 1),
(89, 'Nạc vai heo sốt tương đậu vàng', 129000, '60009082_nac_vai_tuong_dau_1.png', 'Thịt Heo', 5, 0, 0, '2024-04-18', 1, '2024-04-18', 1),
(90, 'Bạch tuộc đại dương', 129000, '60018228_Bachtuocdaiduong_1.png', 'Bạch Tuộc', 8, 0, 0, '2024-04-18', 1, '2024-04-18', 1),
(92, 'Lõi vai bò ướp sốt cay', 129000, '60018687_loivaicay_1.png', 'Thịt bò', 4, 0, 0, '2024-04-18', 1, '2024-04-18', 1),
(94, 'Canh sườn bò', 89000, '60009311_canh_suon_1.png', 'Canh', 3, 0, 0, '2024-04-18', 1, '2024-04-18', 1),
(95, 'Dẻ sườn bò Mỹ tươi', 129000, '60004822_desuontuoi_1.png', 'Bò', 4, 0, 1, '2024-04-18', 1, '2024-04-18', 1),
(96, 'Diềm cơ bò Mỹ sốt cay', 129000, '60017512_diemcosotcay_1.png', 'Bò', 4, 0, 0, '2024-04-18', 1, '2024-04-18', 1),
(98, 'Mực ống sốt hải sản', 129000, '60014122_mucsot_1.png', 'Mực', 8, 0, 0, '2024-04-18', 1, '2024-04-18', 1),
(99, 'Mực ống tươi', 129000, '60017521_muc_ong_tuoi_1.png', 'Mực', 8, 1, 0, '2024-04-18', 1, '2024-04-18', 1),
(119, 'Pepsi 1', 123, '2025214204528_z6189761064912_b553e8773a38542fd95d2aa801ad7417_sp.jpg', '213 3', 16, 0, 1, '2025-02-14', 1, '2025-02-14', 1),
(120, 'com them', 5000, '041980ecba234692a971_1779608067902.jpg_sp', 'khong', 3, 0, 1, '2026-05-24', 1, '2026-05-24', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `tables`
--

CREATE TABLE `tables` (
  `Id` int(11) NOT NULL,
  `Name` varchar(100) NOT NULL,
  `Status` varchar(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `tables`
--

INSERT INTO `tables` (`Id`, `Name`, `Status`) VALUES
(1, 'Bàn Số 1', 'Bàn Trống'),
(3, 'Bàn Số 3', 'Bàn Trống'),
(4, 'Bàn Số 4', 'Bàn Trống'),
(5, 'Bàn Số 5', 'Bàn Trống'),
(6, 'Bàn Số 6', 'Bàn Trống'),
(7, 'Bàn Số 7', 'Bàn Trống'),
(8, 'Bàn Số 8', 'Bàn Trống'),
(9, 'Bàn Số 9', 'Bàn Trống'),
(10, 'Bàn Số 10', 'Bàn Trống'),
(11, 'Bàn Số 11', 'Bàn Trống'),
(12, 'Bàn Số 12', 'Bàn Trống'),
(0, 'Bàn Số 2', 'Bàn Trống');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `types`
--

CREATE TABLE `types` (
  `Id` int(11) NOT NULL,
  `Name` varchar(100) NOT NULL,
  `IdMenu` int(11) NOT NULL,
  `Price` int(11) NOT NULL,
  `CreatedDateTime` date NOT NULL,
  `CreatedUserId` int(11) NOT NULL,
  `LastModifiedDateTime` date NOT NULL,
  `LastModifiedUserId` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `types`
--

INSERT INTO `types` (`Id`, `Name`, `IdMenu`, `Price`, `CreatedDateTime`, `CreatedUserId`, `LastModifiedDateTime`, `LastModifiedUserId`) VALUES
(30, 'Buffe Xèo Xèo', 2, 389000, '2024-04-14', 1, '2024-04-14', 1),
(31, 'Buffe Classic 439k', 2, 439000, '2024-04-14', 1, '2024-04-14', 1),
(51, 'Buffet', 2, 123, '2025-02-14', 1, '2025-02-14', 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `voucher`
--

CREATE TABLE `voucher` (
  `Id` int(11) NOT NULL,
  `Voucher` varchar(10) NOT NULL,
  `PriceVoucher` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `voucher`
--

INSERT INTO `voucher` (`Id`, `Voucher`, `PriceVoucher`) VALUES
(1, 'freeship', 15000),
(2, 'GOGICANTHO', 40000),
(3, 'GIAIPHONGM', 50000);

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `account`
--
ALTER TABLE `account`
  ADD PRIMARY KEY (`Id`),
  ADD UNIQUE KEY `constraint_NameUser` (`Name`),
  ADD UNIQUE KEY `Name` (`Name`);

--
-- Chỉ mục cho bảng `annout`
--
ALTER TABLE `annout`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `IdAcc` (`IdAcc`),
  ADD KEY `annout_ibfk_2` (`IdBill`);

--
-- Chỉ mục cho bảng `bill`
--
ALTER TABLE `bill`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `bill_ibfk_1` (`IdAcc`);

--
-- Chỉ mục cho bảng `billorder`
--
ALTER TABLE `billorder`
  ADD PRIMARY KEY (`Id`);

--
-- Chỉ mục cho bảng `card`
--
ALTER TABLE `card`
  ADD UNIQUE KEY `unique_product_account` (`IdProduct`,`IdAcc`),
  ADD KEY `card_ibfk_1` (`IdAcc`);

--
-- Chỉ mục cho bảng `categoris`
--
ALTER TABLE `categoris`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `CreatedUserId` (`CreatedUserId`),
  ADD KEY `LastModifiedUserId` (`LastModifiedUserId`);

--
-- Chỉ mục cho bảng `chat`
--
ALTER TABLE `chat`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `IdReceiver` (`IdReceiver`),
  ADD KEY `chat_ibfk_1` (`IdSend`);

--
-- Chỉ mục cho bảng `chat_history`
--
ALTER TABLE `chat_history`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `idx_chat_history_user_time` (`IdUser`,`Timestamp`);

--
-- Chỉ mục cho bảng `comment`
--
ALTER TABLE `comment`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `IdAcc` (`IdAcc`);

--
-- Chỉ mục cho bảng `detailbill`
--
ALTER TABLE `detailbill`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `IdBIll` (`IdBIll`),
  ADD KEY `IdProduct` (`IdProduct`);

--
-- Chỉ mục cho bảng `detailbillorder`
--
ALTER TABLE `detailbillorder`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `IdBill` (`IdBill`),
  ADD KEY `IdProduct` (`IdProduct`);

--
-- Chỉ mục cho bảng `detailproducts`
--
ALTER TABLE `detailproducts`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `IdProduct` (`IdProduct`),
  ADD KEY `detailproducts_ibfk_2` (`IdType`);

--
-- Chỉ mục cho bảng `detailtypes`
--
ALTER TABLE `detailtypes`
  ADD KEY `IdCategoris` (`IdCategoris`),
  ADD KEY `IdType` (`IdType`);

--
-- Chỉ mục cho bảng `historyacc`
--
ALTER TABLE `historyacc`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `IdAcc` (`IdAcc`);

--
-- Chỉ mục cho bảng `menu`
--
ALTER TABLE `menu`
  ADD PRIMARY KEY (`Id`);

--
-- Chỉ mục cho bảng `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `CreatedUserId` (`CreatedUserId`),
  ADD KEY `LastModifiedUserId` (`LastModifiedUserId`),
  ADD KEY `IdCategoris` (`IdCategoris`);

--
-- Chỉ mục cho bảng `types`
--
ALTER TABLE `types`
  ADD PRIMARY KEY (`Id`),
  ADD KEY `types_ibfk_3` (`IdMenu`),
  ADD KEY `types_ibfk_1` (`CreatedUserId`),
  ADD KEY `types_ibfk_2` (`LastModifiedUserId`);

--
-- Chỉ mục cho bảng `voucher`
--
ALTER TABLE `voucher`
  ADD PRIMARY KEY (`Id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `account`
--
ALTER TABLE `account`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=242;

--
-- AUTO_INCREMENT cho bảng `annout`
--
ALTER TABLE `annout`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=540;

--
-- AUTO_INCREMENT cho bảng `bill`
--
ALTER TABLE `bill`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=280;

--
-- AUTO_INCREMENT cho bảng `billorder`
--
ALTER TABLE `billorder`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT cho bảng `categoris`
--
ALTER TABLE `categoris`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT cho bảng `chat`
--
ALTER TABLE `chat`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=519;

--
-- AUTO_INCREMENT cho bảng `chat_history`
--
ALTER TABLE `chat_history`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=49;

--
-- AUTO_INCREMENT cho bảng `comment`
--
ALTER TABLE `comment`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=181;

--
-- AUTO_INCREMENT cho bảng `detailbill`
--
ALTER TABLE `detailbill`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=208;

--
-- AUTO_INCREMENT cho bảng `detailbillorder`
--
ALTER TABLE `detailbillorder`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT cho bảng `detailproducts`
--
ALTER TABLE `detailproducts`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=88;

--
-- AUTO_INCREMENT cho bảng `historyacc`
--
ALTER TABLE `historyacc`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=88;

--
-- AUTO_INCREMENT cho bảng `menu`
--
ALTER TABLE `menu`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `products`
--
ALTER TABLE `products`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=121;

--
-- AUTO_INCREMENT cho bảng `types`
--
ALTER TABLE `types`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=53;

--
-- AUTO_INCREMENT cho bảng `voucher`
--
ALTER TABLE `voucher`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `annout`
--
ALTER TABLE `annout`
  ADD CONSTRAINT `annout_ibfk_1` FOREIGN KEY (`IdAcc`) REFERENCES `account` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `card`
--
ALTER TABLE `card`
  ADD CONSTRAINT `card_ibfk_1` FOREIGN KEY (`IdProduct`) REFERENCES `products` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `card_ibfk_2` FOREIGN KEY (`IdAcc`) REFERENCES `account` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `chat`
--
ALTER TABLE `chat`
  ADD CONSTRAINT `chat_ibfk_1` FOREIGN KEY (`IdReceiver`) REFERENCES `account` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `chat_ibfk_2` FOREIGN KEY (`IdSend`) REFERENCES `account` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `comment`
--
ALTER TABLE `comment`
  ADD CONSTRAINT `comment_ibfk_1` FOREIGN KEY (`IdAcc`) REFERENCES `account` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `detailbill`
--
ALTER TABLE `detailbill`
  ADD CONSTRAINT `detailbill_ibfk_1` FOREIGN KEY (`IdBIll`) REFERENCES `bill` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `detailbill_ibfk_2` FOREIGN KEY (`IdProduct`) REFERENCES `products` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `detailproducts`
--
ALTER TABLE `detailproducts`
  ADD CONSTRAINT `detailproducts_ibfk_1` FOREIGN KEY (`IdProduct`) REFERENCES `products` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `detailproducts_ibfk_2` FOREIGN KEY (`IdType`) REFERENCES `types` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `detailtypes`
--
ALTER TABLE `detailtypes`
  ADD CONSTRAINT `detailtypes_ibfk_1` FOREIGN KEY (`IdCategoris`) REFERENCES `categoris` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `detailtypes_ibfk_2` FOREIGN KEY (`IdType`) REFERENCES `types` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `historyacc`
--
ALTER TABLE `historyacc`
  ADD CONSTRAINT `historyacc_ibfk_1` FOREIGN KEY (`IdAcc`) REFERENCES `account` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`IdCategoris`) REFERENCES `categoris` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `types`
--
ALTER TABLE `types`
  ADD CONSTRAINT `types_ibfk_1` FOREIGN KEY (`IdMenu`) REFERENCES `menu` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
