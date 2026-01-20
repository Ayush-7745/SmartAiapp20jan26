const express = require("express");
const cors = require("cors");
const { MongoClient , ObjectId } = require("mongodb");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json());

// Setup Gemini AI
const genAI = new GoogleGenerativeAI("  AIzaSyAQOuCmbDpGFRVvZryOQy-yK3owOGLReg0");

const model = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash",
  systemInstruction: "You are a versatile and highly accurate AI assistant. While you are an expert in MERN stack and DSA, you can provide helpful information on ANY topic the user asks about. Always use Markdown for formatting." 
});

const url = "mongodb+srv://thakurayushmadhukar139_db_user:IQSnzSk7AhAEudkz@cluster0.ynujmvr.mongodb.net/?appName=Cluster0";
const dbName = "ai_notes_db";

// post

app.post("/ask_ai" , (req , res)=>{
	const con = new MongoClient(url);
	const db = con.db(dbName);
	const coll = db.collection("queries");
	
	const prompt= req.body.question;

// now we will call the Ai first , then save the mogodb insie the . then()

model.generateContent(prompt)
.then(result=>{
	
	const aiResponse= result.response.text();
	
	const doc ={
		"question" : req.body.question,
		"answer" : aiResponse,
		"timestamp": new Date().toLocaleString() , 
	};
	coll.insertOne(doc)
	.then(saveRes=> res.send({answer:aiResponse }))
	.catch(err => res.status(500).send(err));
})
	.catch(err=>{
		console.log(err);
		res.status(500).send("AI Error");
	});
});

// Get .sort({ _id: -1 }) is used to organize your data so that the newest items appear first.
// 1 (Ascending): Sorts from oldest to newest (1, 2, 3...).

// -1 (Descending): Sorts from newest to oldest (10, 9, 8...).

app.get("/get_history", (req, res) => {
    const con = new MongoClient(url);
    const db = con.db(dbName);
    const coll = db.collection("queries");

    coll.find().sort({ _id: -1 }).toArray()
        .then(result => res.send(result))
        .catch(err => res.status(500).send(err));
});

// delete

app.delete("/del_query", (req, res) => {
    const con = new MongoClient(url);
    const db = con.db(dbName);
    const coll = db.collection("queries");

    const doc = { "_id": new ObjectId(req.body._id) };
    
    coll.deleteOne(doc)
        .then(result => res.send(result))
        .catch(err => res.status(500).send(err));
});

app.listen(9000, () => { console.log("AI Server ready @ 9000"); });

 


	
	
	
