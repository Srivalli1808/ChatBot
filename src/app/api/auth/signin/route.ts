import { connect } from "../../../dbConfig/dbConfig";
import User from "../../../models/userModel";
import { NextRequest, NextResponse } from "next/server";
import bcryptjs from "bcryptjs";

connect();

export async function POST(request: NextRequest) {
  try {
    const reqBody = await request.json();
    const { email, password } = reqBody;
    console.log("Request received:", reqBody);

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "User does not exist" },
        { status: 400 }
      );
    }

    const validPassword = await bcryptjs.compare(password, user.password);
    if (!validPassword) {
      return NextResponse.json({ error: "Invalid Password" }, { status: 400 });
    }

    const response = NextResponse.json({
      message: "Login successful",
      success: true,
    });

    return response;
  } catch (error: any) {
    console.error("Error in Login", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
