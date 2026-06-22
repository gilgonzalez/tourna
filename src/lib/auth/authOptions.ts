import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";

import { prisma } from "@/lib/db/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Dev Login",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "tu@email.com" },
      },
      async authorize(credentials) {
        if (process.env.DEV_LOGIN_ENABLED !== "true") return null;
        const email = credentials?.email?.trim().toLowerCase();
        if (!email) return null;

        const user = await prisma.user.upsert({
          where: { email },
          update: {},
          create: {
            email,
            name: email.split("@")[0],
          },
        });

        // Onboarding mínimo para poder entrar al panel en modo desarrollo.
        const demoClub = await prisma.club.findUnique({ where: { slug: "demo-club" } });
        const organizerRole = await prisma.role.findUnique({ where: { key: "ORGANIZER" } });
        if (demoClub && organizerRole) {
          await prisma.clubMember.upsert({
            where: { clubId_userId: { clubId: demoClub.id, userId: user.id } },
            update: { roleId: organizerRole.id, isActive: true },
            create: { clubId: demoClub.id, userId: user.id, roleId: organizerRole.id },
          });
        }

        return { id: user.id, email: user.email, name: user.name, image: user.image };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.uid) {
        session.user.id = String(token.uid);
      }
      return session;
    },
  },
};
