import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = (credentials.email as string).toLowerCase().trim();
        const password = credentials.password as string;

        const user = await prisma.user.findUnique({
          where: { email },
          include: { subscription: true },
        });

        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        await prisma.user.update({
          where: { id: user.id },
          data: { lastActiveAt: new Date() },
        });

        await prisma.auditLog.create({
          data: {
            userId: user.id,
            userName: user.name,
            action: 'User Login',
            category: 'AUTH',
            detail: 'Successful login',
            ip: '0.0.0.0',
          },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          businessName: user.businessName,
          businessType: user.businessType,
          industry: user.industry,
          teamSize: user.teamSize,
          source: user.source,
          subscriptionTier: user.subscription?.tier ?? 'FREE',
          subscriptionExpiry: user.subscription?.expiresAt?.toISOString() ?? null,
          joinedDate: user.createdAt.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as any).role;
        token.businessName = (user as any).businessName;
        token.businessType = (user as any).businessType;
        token.industry = (user as any).industry;
        token.teamSize = (user as any).teamSize;
        token.source = (user as any).source;
        token.subscriptionTier = (user as any).subscriptionTier;
        token.subscriptionExpiry = (user as any).subscriptionExpiry;
        token.joinedDate = (user as any).joinedDate;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      (session.user as any).role = token.role;
      (session.user as any).businessName = token.businessName;
      (session.user as any).businessType = token.businessType;
      (session.user as any).industry = token.industry;
      (session.user as any).teamSize = token.teamSize;
      (session.user as any).source = token.source;
      (session.user as any).subscriptionTier = token.subscriptionTier;
      (session.user as any).subscriptionExpiry = token.subscriptionExpiry;
      (session.user as any).joinedDate = token.joinedDate;
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: { strategy: 'jwt' },
});
