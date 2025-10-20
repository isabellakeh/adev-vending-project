//this function will perform the API call to retrieve all the restaurant information.
function loadRestaurantData(){

    var restaurantArray=[];

    fetch('/restaurant', {
        method: 'GET' // Specify the HTTP method (GET in this case)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        return response.json(); // Parse the JSON response
    })
    .then(data => {
        //retrieve response and store it in restaurantArray
        restaurantArray = data
        //print out the array in console
        console.log(restaurantArray);
        //trigger function insertDynamicRestaurants
        insertDynamicRestaurants(restaurantArray)
    })
    .catch(error => {
        console.error('Error:', error); // Handle errors
    });
}

function insertDynamicRestaurants(arrayOfRestaurant){
    //retrieve dynamic restaurant data container via id
    var dynamicRestaurantList = document.getElementById("dynamicRestaurantDataList");
      
    // Start build your new HTML
    var newContent = "<table><tr>";
      
    // Loop through the restaurantArray elements
    for (var i = 0; i < arrayOfRestaurant.length; i++) {
        // Log the current restaurant object to the console
        console.log(arrayOfRestaurant[i]);
        
        // Build up the HTML string for this restaurant
        newContent +=
            "<td><h4>" + arrayOfRestaurant[i].name + "</h4>" +
            "<img src='" + arrayOfRestaurant[i].image_url + "' width='150'><br>"+
            "Rating: " + arrayOfRestaurant[i].rating +"<br>"+
            "Cuisine: " + arrayOfRestaurant[i].cuisine_type +"<br>"+
            "<button type='button' onclick='editRestaurant(this)' restId='"+arrayOfRestaurant[i].id+"'>Edit</button>"+
            "<button type='button' onclick='deleteRestaurantData(this)' restId='"+arrayOfRestaurant[i].id+"'>Delete</button>" +
            "</td>";
        
        // After every third restaurant, end the current row and start a new one
        if ((i + 1) % 3 === 0 && i < arrayOfRestaurant.length - 1) {
            newContent += "</tr><tr>";
        }
    }
    // Close the last row and the table
    newContent += "</tr></table>";

    // Update the innerHTML once, after building the complete HTML string
    dynamicRestaurantList.innerHTML = newContent;
}


function addRestaurantData() {

    // Select the form element
    var formElement = document.getElementById('insertForm');  
    // Create FormData object from the form element to collect the form fields
    // We do this to collect all the form fields and the values 
    var formData = new FormData(formElement); 
    // Convert FormData to a plain object that is convertible to a JSON string
    var restaurantData = Object.fromEntries(formData.entries());
    // Convert the object to JSON string to be able to send through the body
    var jsonString = JSON.stringify(restaurantData)

    fetch('/restaurant', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: jsonString, //json in string
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        response.text()})  // or response.json() if you want to convert it to a JSON object
    .then(data => {
        location.href = "restaurant.html";
    })
    .catch(error => {
        console.error('Error:', error);
    });
}

function deleteRestaurantData(buttonElement)
{
    //use getAttribute to extract the value of restId
    var id = buttonElement.getAttribute("restId");
    //create the url of the API to call
    var api_url = "/restaurant/"+id;
    //trigger the api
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
        location.href = "/restaurant.html";
    })
    .catch(error => {console.error("Error",error)});

}

function editRestaurant(btnElement)
{
    var id = btnElement.getAttribute("restId");
    location.href = "/update_restaurant.html?id="+id;
}

function loadRestaurantDetail()
{
    var restaurantArray = [];
    var params = new  URLSearchParams(location.search);
    var id = params.get("id");
    var api_url = '/restaurant/'+id;

    fetch(api_url, {
        method: 'GET' // Specify the HTTP method (GET in this case)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Error: The response was not ok, please check logs for error message.');
        }
        return response.json(); // Parse the JSON response
    })
    .then(data => {
        //retrieve response and store it in restaurantArray
        restaurantArray = data;
        //send the restaurant details to setRestaurantDetail
        setRestaurantDetail(restaurantArray[0]);
    })
    .catch(error => {
        console.error('Error:', error); // Handle errors
    });
}

function setRestaurantDetail(restaurant)
{
    // Parse the string into a Date object
    var date = new Date(restaurant.opening_date);

    // Extract year, month, and day
    var year = date.getFullYear(); // e.g. 2010
    var month = date.getMonth() + 1; // Month is 0-indexed, so add 1
    var day = date.getDate(); // e.g. 14

    if(month < 10)
        month = "0"+month

    
    if(day < 10)
        day = "0"+day;

    document.getElementById('name').value = restaurant.name; 
    document.getElementById('address').value = restaurant.address;
    document.getElementById('description').value = restaurant.description;
    document.getElementById('rating').value = restaurant.rating;
    document.getElementById('cuisine_type').value = restaurant.cuisine_type;
    document.getElementById('opening_date').value = year+"-"+month+"-"+day;
    document.getElementById('image_url').value = restaurant.image_url;
    document.getElementById('id').value = restaurant.id;
}

    
function updateRestaurantData() {

    var params = new  URLSearchParams(location.search);
    var id = params.get("id");
    var api_url = '/restaurant/'+id;
    var formElement = document.getElementById('updateRestaurantForm');  
    var formData = new FormData(formElement);  
    var restaurantData = Object.fromEntries(formData.entries());
    var jsonString = JSON.stringify(restaurantData)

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
            Error('Error: The response was not ok, please check logs for error message.');
        }response.text()// or response.json() if you expect a JSON response
    })  
    .then(data => {
        location.href="/restaurant.html";
    })
    .catch(error => {
        console.error('Error:', error);
    });
}
