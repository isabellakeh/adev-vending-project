function loadVendingData(){

    var VendingArray=[];

    fetch('/vending_machine', {
        method: 'GET' 
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        return response.json(); 
    })
    .then(data => {
        VendingArray = data
        console.log(VendingArray);
        insertDynamicMachine(VendingArray)
    })
    .catch(error => {
        console.error('Error:', error); // Handle errors
    });
}


function insertDynamicMachine(arrayOfItem) {
    var dynamicVendingMachine = document.getElementById("dynamicVendingMachine");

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

    // Update the innerHTML once, after building the complete HTML string
    dynamicVendingMachine.innerHTML = newContent;
}
  

function showMachineInfo(vendingId) {
    location.href = "/vending-info.html?id=" + vendingId;
}

function loadVendingMachine()
{
    var vendingArray = [];
    var params = new  URLSearchParams(location.search);
    var id = params.get("id");
    var api_url = '/vending_machine/'+id;

    fetch(api_url, {
        method: 'GET' 
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        return response.json(); // Parse the JSON response
    })
    .then(data => {
        vendingArray = data;
        setVendingDetail(vendingArray[0]);
    })
    .catch(error => {
        console.error('Error:', error); 
    });
}

function setVendingDetail(vending) {
    console.log(vending);

    document.getElementById('schoolname').textContent = vending.location.school;
    document.getElementById('blockname').textContent = vending.location.block;
    document.getElementById('floornumber').textContent = vending.location.floor;
    document.getElementById('paymentmethod').textContent = vending.payment_methods;
    document.getElementById('status').textContent = vending.status_name;
    document.getElementById('vendor').textContent = vending.vendor_name;

    var itemNames = vending.items ? vending.items.split(",") : [];
    var itemImages = vending.item_images ? vending.item_images.split(",") : [];

    for (let i = 0; i < itemNames.length; i++) {
        var itemElement = document.getElementById(`item-${i + 1}`);
        var itemNameElement = document.getElementById(`itemname${i + 1}`);

        console.log("Image Path:", itemImages[i]);
        if (itemElement && itemNameElement) {
            itemElement.src = encodeURI(itemImages[i]);
            itemNameElement.textContent = itemNames[i];
        }
    }
}
