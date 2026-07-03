class EmailHandler{
    async execute(payload){
        //console.log("Sending Emial...");
        //console.log(payload);

       /* await new Promise(resolve=>setTimeout(resolve,60000));

         if (Math.random() < 0.5) {
        throw new Error("SMTP Server Unavailable");
    }*/

        await new Promise(resolve => setTimeout(resolve, 100));

        //console.log("Email Sent ✅");
    }
}

export default new EmailHandler();