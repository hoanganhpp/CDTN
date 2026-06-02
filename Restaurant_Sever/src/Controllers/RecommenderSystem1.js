const Bill = require('../models/BillModel')

// Helper function để convert callback thành Promise
const promisify = (fn) => {
    return (...args) => {
        return new Promise((resolve, reject) => {
            fn(...args, (data) => {
                resolve(data);
            });
        });
    };
};

// Wrapper functions cho các Bill methods
// lấy lịch sử sản phẩm đã xem chưa có trong giỏ hàng
const getUserSendHistory = promisify(Bill.rmstUserSendHistory);
// lấy sản phẩm của người khác cùng sản phẩm trong giỏ hàng gợi ý 2 sản phẩm có comment 5 sao
const getUserBaseLike = promisify(Bill.rmstUserBaseLike);
// lấy sản phẩm của người khác cùng sản phẩm trong giỏ hàng gợi ý 2 sản phẩm có số lượng mua nhiều nhất
const getUserBaseBuys = promisify(Bill.rmstUseBaseBuys);
// lấy sản phẩm đã xem
const getItemUserSend = promisify(Bill.rmstGetItemUserSend);

const getBuyTogether = promisify(Bill.rmstBuyTogether);// lấy sản phẩm mua cùng
const getCardRecommendations = promisify(Bill.rmstCard);// lấy sản phẩm từ giỏ hàng
const getHotTrend = promisify(Bill.rcmstHottrend);// lấy sản phẩm hot trend
const getAllProducts = promisify(Bill.rmstGetAllProduct);// lấy tất cả sản phẩm

// Helper function để add products vào list
const addProductsToList = (products, productsList, lengths) => {
    if (products && Array.isArray(products)) {
        products.forEach(element => {
            productsList.push(element.IdProduct || element.Id);
        });
        return lengths + products.length;
    }
    return lengths;
};

// Helper function để xử lý trending products
const processTrendingProducts = async (productsList, remainingLength, idAcc) => {
    try {
        const trendingProducts = await getHotTrend(productsList, remainingLength, idAcc);
        if (trendingProducts) {
            trendingProducts.forEach(element => {
                productsList.push(element.IdProduct);
            });
        }
        return true;
    } catch (error) {
        console.error('Error getting trending products:', error);
        return false;
    }
};

// hàm này để lấy sản phẩm từ giỏ hàng
const processCardRecommendations = async (idAcc, productsList, lengths, newLength) => {
    try {
        const productCard = await getCardRecommendations(idAcc, productsList, newLength);
        if (productCard) {
            productCard.forEach(element => {
                productsList.push(element.Id);
            });
            return lengths + productCard.length;
        }
        return lengths;
    } catch (error) {
        console.error('Error getting card recommendations:', error);
        return lengths;
    }
};

// Main function để get final recommendations
const getFinalRecommendations = async (productsList, scenario) => {
    try {
        const data = await getAllProducts(productsList);
        if (data) {
            return {
                success: true,
                massege: `Thanh cong ${scenario}`,
                data: data
            };
        } else {
            return {
                success: false,
                massege: `That bai ${scenario}`
            };
        }
    } catch (error) {
        console.error('Error getting final recommendations:', error);
        return {
            success: false,
            massege: `That bai ${scenario}`
        };
    }
};

// Core recommendation logic
const getRecommendationsWithUserBaseLike = async (idAcc, productsList, lengths, scenario) => {
    try {
        // Tìm người có sở thích tương tự
        const userBaseLike = await getUserBaseLike(idAcc, productsList);
        if (userBaseLike) {
            lengths = addProductsToList(userBaseLike, productsList, lengths);

            // Tìm người có hành vi mua tương tự
            const userBaseBuy = await getUserBaseBuys(idAcc, productsList);
            if (userBaseBuy) {
                lengths = addProductsToList(userBaseBuy, productsList, lengths);
            }
        }

        // Xử lý card recommendations
        const cardLength = Math.ceil((12 - lengths) / 2);
        if (cardLength > 0) {
            lengths = await processCardRecommendations(idAcc, productsList, lengths, cardLength);
        }

        // Xử lý trending products
        const trendingLength = 12 - lengths;
        if (trendingLength > 0) {
            await processTrendingProducts(productsList, trendingLength, idAcc);
        }

        return await getFinalRecommendations(productsList, scenario);
    } catch (error) {
        console.error('Error in getRecommendationsWithUserBaseLike:', error);
        return {
            success: false,
            massege: 'That bai'
        };
    }
};

// Main RecommenderSystem function
exports.RecommenderSystem = async (req, res) => {
    try {
        const IdAcc = req.Id;
        let ProductsRecmst = [];
        let Lengths = 0;

        // Bước 1: Lấy lịch sử sản phẩm đã xem
        const userSend = await getUserSendHistory(IdAcc);

        if (userSend) {
            // Scenario: Có sản phẩm đã xem không trong giỏ hàng
            Lengths = addProductsToList(userSend, ProductsRecmst, Lengths);
            const result = await getRecommendationsWithUserBaseLike(IdAcc, ProductsRecmst, Lengths, '1');
            return res.status(200).json(result);
        } else {
            // Scenario: Không có sản phẩm đã xem hoặc đã có trong giỏ hàng
            const itemSend = await getItemUserSend(IdAcc);

            if (itemSend) {
                // Xử lý sản phẩm mua cùng
                for (let i = 0; i < itemSend.length; i++) {
                    try {
                        const item = await getBuyTogether(itemSend[i].IdProduct, IdAcc);
                        if (item) {
                           
                            if (Array.isArray(item)) {
                                item.forEach(product => {
                                    ProductsRecmst.push(product.IdProduct);
                                    Lengths++;
                                });
                            } else {
                                ProductsRecmst.push(item.IdProduct);
                                Lengths++;
                            }
                        }
                    } catch (error) {
                        console.error('Error processing buy together:', error);
                    }
                }

                const result = await getRecommendationsWithUserBaseLike(IdAcc, ProductsRecmst, Lengths, '5');
                return res.status(200).json(result);
            } else {
                // Scenario: Không có sản phẩm đã xem và không có trong giỏ hàng
                const result = await getRecommendationsWithUserBaseLike(IdAcc, ProductsRecmst, Lengths, '9');
                return res.status(200).json(result);
            }
        }
    } catch (error) {
        console.error('Error in RecommenderSystem:', error);
        return res.status(500).json({
            massege: 'That bai',
            error: 'Internal server error'
        });
    }
};
