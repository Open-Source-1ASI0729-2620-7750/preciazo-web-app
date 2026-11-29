import { User } from './user.entity';

describe('User', () => {
  const user = new User({
    id: 1,
    email: 'maria.lopez@preciazo.pe',
    fullName: 'María del Carmen López',
    roles: ['ROLE_BUYER'],
  });

  it('should build the initials from the first two names', () => {
    expect(user.initials).toBe('MD');
  });

  it('should tell if the user has a role', () => {
    expect(user.hasRole('ROLE_BUYER')).toBe(true);
    expect(user.hasRole('ROLE_MERCHANT')).toBe(false);
  });
});