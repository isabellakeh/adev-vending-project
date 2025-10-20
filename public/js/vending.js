function loadVendingItemData(){

    var VendingMachineItemArray=[];

    fetch('/item', {
        method: 'GET' 
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        return response.json(); 
    })
    .then(data => {
        VendingMachineItemArray = data
        console.log(VendingMachineItemArray);
        insertDynamicItem(VendingMachineItemArray)
    })
    .catch(error => {
        console.error('Error:', error); // Handle errors
    });
}


function insertDynamicItem(arrayOfItem){
    var dynamicItemList = document.getElementById("dynamicItemList");    

    var newContent = "<table><tr>";
      
    for (var i = 0; i < arrayOfItem.length; i++) {
        console.log(arrayOfItem[i]);
        var availabilityText = arrayOfItem[i].availability === 1 ? "In Stock" : "Out Of Stock";
        
        newContent +=
            "<td><h3>" + arrayOfItem[i].item_name + "</h3>" +
            "<img src='" + arrayOfItem[i].item_image + "' width='150'><br><br>"+
            "Price: " + arrayOfItem[i].item_cost +"<br>"+
            "Availability: " + availabilityText + "<br>" +
            "Stock: " + arrayOfItem[i].item_quantity + "<br>" +
            "<button class ='edit-item-button' type='button' onclick='openEditModal("+arrayOfItem[i].item_id+")'  itemId='"+arrayOfItem[i].item_id+"'>Edit</button>"+
            "<button class ='delete-item-button' type='button' onclick='deleteConfirmation(this)' itemId='"+arrayOfItem[i].item_id+"'>Delete</button>" +
            "</td>";
        
        if ((i + 1) % 3 === 0 && i < arrayOfItem.length - 1) {
            newContent += "</tr><tr>";
        }
    }
    // Close the last row and the table
    newContent += "</tr></table>";

    // Update the innerHTML once, after building the complete HTML string
    dynamicItemList.innerHTML = newContent;
}

function addItemInformation() {

    var formElement = document.getElementById('NewItemForm');  
    var formData = new FormData(formElement); 
    var itemInformation = Object.fromEntries(formData.entries());
    var jsonString = JSON.stringify(itemInformation)

    fetch('/item', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: jsonString, 
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        response.text()})  
    .then(data => {
        location.href = "items.html";
    })
    .catch(error => {
        console.error('Error:', error);
    });
}

function addItemModal(){
    var modal = document.getElementById("addItemBG");

    var btn = document.getElementById("createFormPopUp");

    var span = document.getElementsByClassName("close")[0];


    btn.onclick = function() {
    modal.style.display = "block";
    }

    span.onclick = function() {
    modal.style.display = "none";
    }

    window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
    }
}

function deleteConfirmation(buttonElement) {
    if (confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
        deleteItemData(buttonElement); // Call the existing delete function if confirmed
    }
}

function deleteItemData(buttonElement)
{  
    var id = buttonElement.getAttribute("itemId");
    var api_url = "/item/"+id;
    fetch(api_url,{
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        response.json
    })
    .then(data => {
        //reload the restaurat.html page
        location.href = "/items.html";
    })
    .catch(error => {console.error("Error",error)});

}

function showEditForm() {
    document.getElementById('EditItemBG').style.display = 'block';
}

function hideEditForm() {
    document.getElementById('EditItemBG').style.display = 'none';
} 

function openEditModal(itemId) {
    document.getElementById('EditItemId').value = itemId;

    fetch('/item/' + itemId, {
        method: 'GET'
    })
    .then(response => {  
        if (!response.ok) {
           throw new Error('Cannot get item data');
        }
        return response.json();
    })
    .then(data => {
        document.getElementById('editname').value = data.item_name;
        document.getElementById('editcost').value = data.item_cost;
        document.getElementById('editimage').value = data.item_image;
        document.getElementById('editquantity').value = data.item_quantity;
        if (data.availability === 1) {
            document.getElementById('editavailabilityyes').checked = true;
        } else {
            document.getElementById('editavailabilityno').checked = true;
        }
        showEditForm();
    })
    .catch(error => {
        console.error('Error:', error);
    });
}



function updateItemData() {

    var itemId = document.getElementById('EditItemId').value;
    var api_url = '/item/' + itemId;

    var formElement = document.getElementById('UpdateItemForm');  
    var formData = new FormData(formElement);  
    var itemData = Object.fromEntries(formData.entries());
    var jsonString = JSON.stringify(itemData)

    fetch(api_url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: jsonString
    })
    .then(response => {
        if(!response.ok)
        {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }response.json()
    })  
    .then(data => {
        location.href="/items.html";
    })
    .catch(error => {
        console.error('Error:', error);
    });
}

function searchItems() {
    var input = document.getElementById('search');
    var filter = input.value.toLowerCase();
    var itemsContainer = document.getElementById('dynamicItemList');
    var items = itemsContainer.getElementsByTagName('td');

    for (var i = 0; i < items.length; i++) {
        var itemName = items[i].getElementsByTagName('h3')[0];
        if (itemName) {
            var textValue = itemName.textContent || itemName.innerText;
            if (textValue.toLowerCase().indexOf(filter) > -1) {
                items[i].style.display = '';  
            } else {
                items[i].style.display = 'none';  
            }
        }
    }
}

function searchVending() {
    var input = document.getElementById('search');
    var filter = input.value.toLowerCase();
    var itemsContainer = document.getElementById('dynamicVendingMachine');
    var items = itemsContainer.getElementsByTagName('td');

    for (var i = 0; i < items.length; i++) {
        var itemName = items[i].getElementsByTagName('h3')[0];
        if (itemName) {
            var textValue = itemName.textContent || itemName.innerText;
            if (textValue.toLowerCase().indexOf(filter) > -1) {
                items[i].style.display = '';  
            } else {
                items[i].style.display = 'none';  
            }
        }
    }
}

