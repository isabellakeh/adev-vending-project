var express = require("express");
var db = require('./db-connections');
var app = express();
app.use(express.json());
 //static files are to be served from the public folder - for eg. html, images, css
 app.use(express.static("./public"));



app.route("/item").get(function (req,res){
    
    var sql =  "SELECT * FROM VENDING_MACHINE.ITEM";
    
    db.query(sql, function(error, result){ // Execute the query on the database
        if(error) // Check for any errors in the query
        {
            console.error('Database query error:', error);
            throw error; // If there is an error, throw it (this will crash the app)
        }
        else{
            res.json(result);// If the query is successful, send the results as a JSON response
        }
    });
});

app.route("/item").post(function (req,res){
    var sql = "INSERT INTO VENDING_MACHINE.ITEM (item_name, item_cost, item_image, availability, item_quantity) VALUES (?, ?, ?, ?, ?)";
    var parameter = [req.body.name, req.body.cost, req.body.image, req.body.availability, req.body.quantity];
    //Perform database query
    db.query(sql, parameter, function(error, result){
        if(error)
        {
            console.error('Database query error:', error);
            throw error;
        }
        else{
            res.json(result);
        }
    });

});

app.route("/item/:id").delete(function (req,res){
    var itemId = req.params.id;
    var sql = "DELETE FROM VENDING_MACHINE.ITEM WHERE item_id = ?";
    var parameter = [itemId];

    db.query(sql, parameter, function(error, result){
        if(error)
        {
            console.error('Database query error:', error);
            throw error;
        }
        else{
            res.json(result);
        }
    });
    
});

app.route("/item/:id").get(function (req,res){
    var itemId = req.params.id;
    var sql = "SELECT * FROM VENDING_MACHINE.ITEM WHERE item_id = ?";
    var parameter = [itemId];

    db.query(sql, parameter, function(error, result){
        if(error)
        {
            console.error('Database query error:', error);
            throw error;
        }
        else{
            if (result.length > 0) {
                res.json(result[0]); 
            } else {
                throw error; 
            }
        }
    });
});
  
app.route("/item/:id").put(function (req,res){
    var itemId = req.params.id;
    var sql = "UPDATE VENDING_MACHINE.ITEM SET item_name = ?, item_cost = ?, item_image = ?, availability = ?, item_quantity = ? WHERE item_id = ?";
    var parameter = [req.body.editname, req.body.editcost, req.body.editimage, req.body.editavailability, req.body.editquantity, itemId];

    //Perform database query
    db.query(sql, parameter, function(error, result){
        if(error)
        {
            console.error('Database query error:', error);
            throw error;
        }
        else{
            res.json(result);
        }
    });

});


app.route("/vending_machine").get(function (req,res){
    
    var sql =  "SELECT vending_machine.vending_machine_id, location.school, location.block, location.floor, status.status_name, GROUP_CONCAT(payment_method.payment_name SEPARATOR ', ') AS payment_methods FROM vending_machine JOIN location ON vending_machine.location_id = location.location_id JOIN status ON vending_machine.status_id = status.status_id JOIN vending_payment ON vending_machine.vending_machine_id = vending_payment.vending_id JOIN payment_method ON vending_payment.payment_id = payment_method.payment_id GROUP BY vending_machine.vending_machine_id, location.school, location.block, location.floor, status.status_name;"
    db.query(sql, function (error, result) {    
        if (error) {
            console.error('Database query error:', error);
            throw error;
        } else {
            var transformedResult = result.map(item => ({
                vending_machine_id: item.vending_machine_id,
                status_name: item.status_name,
                payment_methods: item.payment_methods, 
                location: {
                    school: item.school,
                    block: item.block,
                    floor: item.floor
                }
            }));
            res.json(transformedResult);
        }
    });
});

app.route("/vending_machine/:id").get(function (req,res){

    var machineId = req.params.id;
    var sql = `SELECT 
    vending_machine.vending_machine_id, 
    GROUP_CONCAT(DISTINCT payment_method.payment_name SEPARATOR ', ') AS payment_methods, 
    location.school, 
    location.block, 
    location.floor, 
    status.status_name, 
    vending_machine.vendor_name,
    group_concat(DISTINCT item_image separator ',') as item_images,
    GROUP_CONCAT(DISTINCT item.item_name SEPARATOR ',') AS item_names
    FROM vending_machine 
    JOIN vending_payment ON vending_machine.vending_machine_id = vending_payment.vending_id 
    JOIN payment_method ON vending_payment.payment_id = payment_method.payment_id
    JOIN location ON vending_machine.location_id = location.location_id 
    JOIN status ON vending_machine.status_id = status.status_id 
    JOIN vending_item ON vending_machine.vending_machine_id = vending_item.vending_machine_id
    JOIN item ON vending_item.item_id = item.item_id
    where vending_machine.vending_machine_id=?
    GROUP BY 
    vending_machine.vending_machine_id
    `;

    var parameter = [machineId];

    db.query(sql, parameter, function(error, result){
        if (error) {
            console.error('Database query error:', error);
            throw error;
        } else {
            console.log(result);  
            var transformedResult = result.map(item => ({
                vending_machine_id: item.vending_machine_id,
                status_name: item.status_name,
                vendor_name: item.vendor_name,  
                payment_methods: item.payment_methods,
                location: {
                    school: item.school,
                    block: item.block,
                    floor: item.floor,
                },
                items: item.item_names,
                item_images: item.item_images,
            }));
            
            res.json(transformedResult);
        }
    });
});



app.route("/vending_machine/section").get(function (req, res) {
    console.log("Request query parameters:", req.query);

    // Parse the section parameter
    var section = parseInt(req.query.section);
    console.log("Backend received section parameter:", section);

    var sql = 
    `SELECT vending_machine.vending_machine_id, location.school, location.block, location.floor, status.status_name, 
    GROUP_CONCAT(payment_method.payment_name SEPARATOR ', ') AS payment_methods 
    FROM vending_machine 
    JOIN location ON vending_machine.location_id = location.location_id 
    JOIN status ON vending_machine.status_id = status.status_id 
    JOIN vending_payment ON vending_machine.vending_machine_id = vending_payment.vending_id 
    JOIN payment_method ON vending_payment.payment_id = payment_method.payment_id  
    WHERE location.section = 3
    GROUP BY vending_machine.vending_machine_id`;

    console.log("Executing SQL query with parameter:", parameter);
    console.log("Final SQL Query:", db.format(sql, parameter));

    db.query(sql, parameter, function (error, result) {
        if (error) {
            console.error("Database query error:", error.sqlMessage || error.message || error);
            res.status(500).json({ error: "Database query error" });
        } else {
            console.log("Database query result:", result);
            var transformedResult = result.map(item => ({
                vending_machine_id: item.vending_machine_id,
                status_name: item.status_name,
                payment_methods: item.payment_methods,
                location: {
                    school: item.school,
                    block: item.block,
                    floor: item.floor,
                },
            }));
            console.log("Transformed result:", transformedResult);
            res.json(transformedResult);
        }
    });
});





app.listen(8080, "127.0.0.1");
console.log("Webserver is started on http://127.0.0.1:8080");