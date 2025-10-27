import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";
import { getLoginUrl } from "@/const";

const roleConfig = {
  commander: { name: "القائد الأعظم", icon: "👑", color: "from-red-600 to-red-800" },
  general: { name: "جنرال", icon: "⚔️", color: "from-orange-600 to-orange-800" },
  diplomat: { name: "دبلوماسي", icon: "🤝", color: "from-blue-600 to-blue-800" },
  moderator: { name: "مشرف", icon: "🛡️", color: "from-purple-600 to-purple-800" },
  deputy: { name: "نائب", icon: "📋", color: "from-green-600 to-green-800" },
  elder: { name: "شيخ", icon: "🧙", color: "from-yellow-600 to-yellow-800" },
  member: { name: "عضو", icon: "⚡", color: "from-slate-600 to-slate-800" },
};

export default function Members() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const { data: users, isLoading } = trpc.users.getAll.useQuery();

  const filteredUsers = useMemo(() => {
    if (!users) return [];

    return users.filter((user) => {
      const matchesSearch = user.name?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
      const matchesRole = !selectedRole || user.unionRole === selectedRole;
      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, selectedRole]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Card className="p-8 text-center border-red-900 bg-slate-800">
          <h1 className="text-2xl font-bold text-red-500 mb-4">الأعضاء</h1>
          <p className="text-slate-300 mb-6">يجب تسجيل الدخول للوصول إلى قائمة الأعضاء</p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-red-600 hover:bg-red-700"
          >
            تسجيل الدخول
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-red-500 mb-2">👥 أعضاء الاتحاد</h1>
          <p className="text-slate-400">قائمة شاملة بجميع أعضاء اتحاد طحن</p>
        </div>

        {/* Search and Filter */}
        <Card className="border-red-900 bg-slate-950 p-6 mb-8">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute right-3 top-3 text-slate-500" size={20} />
              <Input
                type="text"
                placeholder="ابحث عن عضو..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 pr-10"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedRole(null)}
                className={`px-4 py-2 rounded text-sm font-semibold transition-all ${
                  selectedRole === null
                    ? "bg-red-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                الكل
              </button>
              {Object.entries(roleConfig).map(([role, config]) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`px-4 py-2 rounded text-sm font-semibold transition-all ${
                    selectedRole === role
                      ? "bg-red-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {config.icon} {config.name}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Members Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="animate-spin text-red-500" size={40} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                const config = roleConfig[user.unionRole as keyof typeof roleConfig];
                return (
                  <Card
                    key={user.id}
                    className={`bg-gradient-to-br ${config.color} border-2 border-opacity-50 p-6 hover:shadow-lg transition-all`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-4xl">{config.icon}</div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white">{user.name}</h3>
                        <p className="text-sm text-slate-200 mt-1">{config.name}</p>
                        
                        {user.bio && (
                          <p className="text-sm text-slate-300 mt-3 italic">{user.bio}</p>
                        )}

                        <div className="mt-4 pt-4 border-t border-white border-opacity-20 space-y-2 text-xs text-slate-200">
                          {user.email && (
                            <div>
                              <span className="font-semibold">البريد:</span> {user.email}
                            </div>
                          )}
                          {user.joinedAt && (
                            <div>
                              <span className="font-semibold">الانضمام:</span> {new Date(user.joinedAt).toLocaleDateString("ar-SA")}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-slate-400 text-lg">لم يتم العثور على أعضاء</p>
              </div>
            )}
          </div>
        )}

        {/* Statistics */}
        {users && users.length > 0 && (
          <div className="mt-12 pt-8 border-t border-red-900">
            <h2 className="text-2xl font-bold text-red-500 mb-6">إحصائيات الأعضاء</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-red-900 bg-slate-950 p-6 text-center">
                <div className="text-3xl font-bold text-red-500">{users.length}</div>
                <div className="text-slate-400 text-sm mt-2">إجمالي الأعضاء</div>
              </Card>
              {Object.entries(roleConfig).map(([role, config]) => {
                const count = users.filter(u => u.unionRole === role).length;
                return (
                  <Card key={role} className="border-slate-700 bg-slate-950 p-6 text-center">
                    <div className="text-2xl font-bold text-slate-100">{count}</div>
                    <div className="text-slate-400 text-sm mt-2">{config.name}</div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

