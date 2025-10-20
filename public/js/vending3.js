function showVendingSection(section) {
    location.href="/vending_list_section.html?section=" + section;
}

function loadSectionData() {
    var params = new URLSearchParams(location.search); 
    var section = params.get("section"); 
    console.log("section parameter from url:", section);
    var api_url = '/vending_machine/section?section=' + encodeURIComponent(section); 

    fetch(api_url, {
        method: 'GET',
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error: The response was not ok, please check logs for error message.');
            }
            return response.json();
        })
        .then(data => {
            console.log("API response data:", data);
            vendingArray = data;
            insertDynamicSection(vendingArray);
        })
        .catch(error => {
            console.error('Error fetching data:', error);
        });
}




function insertDynamicSection(arrayOfItem) {
    var dynamicVendingMachine = document.getElementById("VendingMachine");

    var schools = {};

    arrayOfItem.forEach(item => {
        if (!schools[item.location.school]) {
            schools[item.location.school] = [];
        }
        schools[item.location.school].push(item);
    });

    var newContent = "<div>";

    for (var school in schools) {
        newContent += `<h1>${school}</h1><table><tr>`;

        var vendingMachines = schools[school];
        vendingMachines.forEach((machine, index) => {
            newContent +=
                "<td><h3>Block " + machine.location.block +
                " Floor " + machine.location.floor + "</h3>" +
                "<img src='images/vending.png' width='150'><br><br>" +
                "Status: " + machine.status_name + "<br>" +
                "Payment Methods: " + machine.payment_methods + "<br><br>" +
                "<a href='#' onclick='showMachineInfo(" + machine.vending_machine_id + ")'>Machine Information</a>" +
                "</td>";

            if ((index + 1) % 4 === 0 && index < vendingMachines.length - 1) {
                newContent += "</tr><tr>";
            }
        });

        newContent += "</tr></table>";
    }

    newContent += "</div>";

    dynamicVendingMachine.innerHTML = newContent;
}
  