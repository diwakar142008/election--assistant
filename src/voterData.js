const generateVoters = () => {
  const firstNames = [
    "Rajesh", "Priya", "Suresh", "Kavitha", "Murugan", "Lakshmi",
    "Vijay", "Meena", "Arun", "Deepa", "Kumar", "Sunita",
    "Ganesh", "Radha", "Senthil", "Anitha", "Ramesh", "Geetha",
    "Karthik", "Saranya", "Balamurugan", "Nithya", "Selvam", "Revathi",
    "Dinesh", "Parvathi", "Manoj", "Sangeetha", "Vinoth", "Malathi",
    "Arjun", "Divya", "Prakash", "Kamala", "Siva", "Usha",
    "Ravi", "Padma", "Mani", "Valli", "Chandran", "Indira",
    "Balaji", "Suganya", "Natarajan", "Bhavani", "Saravanan", "Mythili"
  ];

  const lastNames = [
    "Kumar", "Raj", "Devi", "Murugan", "Krishnan", "Rajan",
    "Pillai", "Nadar", "Gounder", "Chettiar", "Iyengar", "Iyer",
    "Sharma", "Verma", "Singh", "Patel", "Reddy", "Nair",
    "Menon", "Subramanian", "Venkatesh", "Ramasamy", "Pandian", "Selvakumar"
  ];

  const constituencies = [
    "Chennai North", "Chennai South", "Chennai Central",
    "Coimbatore North", "Coimbatore South",
    "Madurai East", "Madurai West",
    "Trichy East", "Trichy West",
    "Salem", "Erode", "Tirunelveli",
    "Vellore", "Kancheepuram", "Thanjavur",
    "Cuddalore", "Dindigul", "Tiruppur"
  ];

  const streets = [
    "Anna Nagar", "T Nagar", "Adyar", "Velachery", "Tambaram",
    "Porur", "Ambattur", "Avadi", "Perambur", "Royapuram",
    "Gandhi Nagar", "Nehru Street", "Rajaji Road", "Kamaraj Avenue",
    "MGR Street", "Periyar Nagar", "Ambedkar Road", "Bharat Nagar"
  ];

  const voters = [];
  for (let i = 1; i <= 500; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const constituency = constituencies[Math.floor(Math.random() * constituencies.length)];
    const street = streets[Math.floor(Math.random() * streets.length)];
    const age = Math.floor(Math.random() * 60) + 18;
    const gender = Math.random() > 0.5 ? "Male" : "Female";
    const partNo = Math.floor(Math.random() * 20) + 1;
    const serialNo = Math.floor(Math.random() * 500) + 1;
    const epicNo = "TN" + String(Math.floor(Math.random() * 9000000) + 1000000);
    const boothNo = Math.floor(Math.random() * 50) + 1;
    const boothName = `Government School Booth ${boothNo}, ${street}`;
    const pincode = String(600000 + Math.floor(Math.random() * 99999));

    voters.push({
      id: i,
      epicNo,
      name: `${firstName} ${lastName}`,
      fatherName: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastName}`,
      age,
      gender,
      dob: `${String(Math.floor(Math.random() * 28) + 1).padStart(2, "0")}/${String(Math.floor(Math.random() * 12) + 1).padStart(2, "0")}/${2024 - age}`,
      address: `${Math.floor(Math.random() * 200) + 1}, ${street}, ${constituency}`,
      pincode,
      constituency,
      partNo: `Part ${partNo}`,
      serialNo,
      boothNo,
      boothName,
      state: "Tamil Nadu",
      status: Math.random() > 0.1 ? "Active" : "Pending Verification"
    });
  }
  return voters;
};

export const VOTERS = generateVoters();
