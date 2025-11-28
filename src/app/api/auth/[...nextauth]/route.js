import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import dbConnect from "@/lib/db";
import User from "@/models/User";

export const authOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            if (account.provider === "google") {
                const { name, email, image } = user;
                try {
                    await dbConnect();
                    let userExists = await User.findOne({ email });

                    if (!userExists) {
                        await User.create({
                            name,
                            email,
                            image,
                        });
                    }
                    return true;
                } catch (error) {
                    console.log(error);
                    return false;
                }
            }
            return true;
        },
        async session({ session, token }) {
            // Add user ID to session
            await dbConnect();
            const user = await User.findOne({ email: session.user.email });
            if (user) {
                session.user.id = user._id.toString();
            }
            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
