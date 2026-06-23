const axios = require("axios");

async function checkSales() {
    try {
        const response = await axios.get(
            "https://www.kmonstar.com.tw/products/%E6%87%89%E5%8B%9F-260717-nct-jnjm-both-sides-the-1st-mini-album-%E5%B0%88%E8%BC%AF%E7%99%BC%E8%A1%8C%E7%B4%80%E5%BF%B5%E7%B0%BD%E5%90%8D%E6%9C%83-in-kaohsiung.json"
        );

        console.log("目前銷量：", response.data.total_sold);

    } catch (err) {
        console.error(err.message);
    }
}

checkSales();