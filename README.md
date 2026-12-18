# Mashjid Hisab

A mosque management platform where anyone can create a mosque and manage it in one place: members (muqtadi), users, roles, and finances.

Mashjid Hisab helps mosque committees replace paper registers and scattered spreadsheets with a clear, organized system that works for both tech-savvy and non-tech users.

## Features

- **Create and manage mosques:** anyone can register a mosque and become its admin.
- **Member (muqtadi) management:** keep an organized record of the people who attend and support the mosque.
- **User and role management:** control who can see and do what inside each mosque.
- **Finance and accounting:** track funds, accounts, and categories for donations and expenses.
- **Family system:** group members under a family, with a family head as the main account and other family members as lighter records.
- **Easy onboarding:**
  - Admins can create member accounts directly for people who are not tech-savvy.
  - Admins can generate a shareable invite link for members to join.
- **Multi-mosque support:** a user can belong to more than one mosque and switch between them.
- **Secure authentication:** register, login, email verification, and password reset.

## Roles

| Role             | Purpose                                              |
| ---------------- | ---------------------------------------------------- |
| Super Admin      | Oversees the whole platform                          |
| Mosque Admin     | Creates and fully manages their mosque               |
| Staff            | Helps with day-to-day management                     |
| Committee Member | Takes part in mosque committee work and oversight    |
| Member           | Regular mosque member (muqtadi)                      |

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/aminur-islam-sojib/mashjid-hisab.git
   cd mashjid-hisab
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with your environment variables (database URL, auth secret, and so on).
4. Start the development server:
   ```bash
   npm run dev
   ```

## Author

Built by [Aminur Islam Sojib](https://github.com/aminur-islam-sojib).
