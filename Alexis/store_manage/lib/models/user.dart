class User {
  final String uid;
  final String email;
  final String name;
  final String phone;
  final String role; // admin, cashier, customer
  final String status; // active, inactive
  final DateTime createdAt;

  User({
    required this.uid,
    required this.email,
    required this.name,
    required this.phone,
    required this.role,
    required this.status,
    required this.createdAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      uid: json['uid'] ?? '',
      email: json['email'] ?? '',
      name: json['name'] ?? '',
      phone: json['phone'] ?? '',
      role: json['role'] ?? 'cashier',
      status: json['status'] ?? 'active',
      createdAt: json['createdAt'] is DateTime
          ? json['createdAt']
          : DateTime.parse(json['createdAt'] ?? DateTime.now().toString()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'uid': uid,
      'email': email,
      'name': name,
      'phone': phone,
      'role': role,
      'status': status,
      'createdAt': createdAt,
    };
  }

  bool get isAdmin => role == 'admin';
  bool get isCashier => role == 'cashier';
  bool get isCustomer => role == 'customer';
}
