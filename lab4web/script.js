document.getElementById('fetchBtn').addEventListener('click', () => {
    const code = document.getElementById('countryCode').value;
    const resultArea = document.getElementById('resultArea');
    const status = document.getElementById('statusMessage');

    async function makeRequest(retries = 3) {
        status.innerText = "Завантаження...";
        status.className = "";
        resultArea.classList.add('hidden');

        try {
            const response = await fetch(`/api?country=${encodeURIComponent(code)}`);
            
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || "Серверна помилка");
            }

            const data = await response.json();
            
            // Відображення результату
            document.getElementById('resName').innerText = data.name;
            document.getElementById('resCap').innerText = data.capital;
            document.getElementById('resReg').innerText = data.region;
            document.getElementById('resInc').innerText = data.income;
            
            resultArea.classList.remove('hidden');
            status.innerText = "";

        } catch (error) {
            // ПУНКТ 4: Повтор запиту при помилці мережі
            if (retries > 0) {
                status.innerText = `Помилка. Повторна спроба (${retries})...`;
                setTimeout(() => makeRequest(retries - 1), 1000);
            } else {
                // ПУНКТ 5: Повідомлення про помилку без alert()
                status.innerText = "Помилка: " + error.message;
                status.className = "error-text";
            }
        }
    }

    makeRequest();
});