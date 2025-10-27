import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Loader2, Shield, Sword, Users } from "lucide-react";

const roleConfig = {
  commander: {
    name: "القائد الأعظم",
    icon: "👑",
    color: "from-red-600 to-red-800",
    borderColor: "border-red-600",
    bgColor: "bg-red-950",
    description: "قائد الاتحاد والمسؤول الأول عن جميع القرارات الاستراتيجية",
  },
  general: {
    name: "جنرال",
    icon: "⚔️",
    color: "from-orange-600 to-orange-800",
    borderColor: "border-orange-600",
    bgColor: "bg-orange-950",
    description: "قادة عسكريون مسؤولون عن العمليات الحربية والاستراتيجية",
  },
  diplomat: {
    name: "دبلوماسي",
    icon: "🤝",
    color: "from-blue-600 to-blue-800",
    borderColor: "border-blue-600",
    bgColor: "bg-blue-950",
    description: "مسؤولون عن العلاقات الدبلوماسية والتحالفات",
  },
  moderator: {
    name: "مشرف",
    icon: "🛡️",
    color: "from-purple-600 to-purple-800",
    borderColor: "border-purple-600",
    bgColor: "bg-purple-950",
    description: "مشرفو المنتدى والشات والنظام العام",
  },
  deputy: {
    name: "نائب",
    icon: "📋",
    color: "from-green-600 to-green-800",
    borderColor: "border-green-600",
    bgColor: "bg-green-950",
    description: "نواب يساعدون في إدارة الاتحاد",
  },
  elder: {
    name: "شيخ",
    icon: "🧙",
    color: "from-yellow-600 to-yellow-800",
    borderColor: "border-yellow-600",
    bgColor: "bg-yellow-950",
    description: "أعضاء كبار ذوو خبرة وحكمة",
  },
  member: {
    name: "عضو",
    icon: "⚡",
    color: "from-slate-600 to-slate-800",
    borderColor: "border-slate-600",
    bgColor: "bg-slate-950",
    description: "أعضاء الاتحاد العاديون",
  },
};

export default function UnionStructure() {
  const { data: hierarchy, isLoading } = trpc.union.getHierarchy.useQuery();
  const { data: alliances } = trpc.union.getAlliances.useQuery();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Loader2 className="animate-spin text-red-500" size={40} />
      </div>
    );
  }

  const hierarchyOrder = ["commander", "general", "diplomat", "moderator", "deputy", "elder", "member"] as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-red-500 mb-4">⚔️ هيكل اتحاد طحن ⚔️</h1>
          <p className="text-xl text-slate-300">البنية التنظيمية والرتب العسكرية</p>
        </div>

        {/* Hierarchy */}
        <div className="space-y-8 mb-16">
          {hierarchyOrder.map((role) => {
            const members = hierarchy?.[role] || [];
            const config = roleConfig[role];

            if (members.length === 0) return null;

            return (
              <div key={role} className="space-y-4">
                {/* Role Header */}
                <div className={`bg-gradient-to-r ${config.color} p-6 rounded-lg border-2 ${config.borderColor}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{config.icon}</span>
                    <div>
                      <h2 className="text-3xl font-bold text-white">{config.name}</h2>
                      <p className="text-slate-200 text-sm">{config.description}</p>
                    </div>
                  </div>
                </div>

                {/* Members Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {members.map((member) => (
                    <Card
                      key={member.id}
                      className={`${config.bgColor} border-2 ${config.borderColor} p-6 hover:shadow-lg transition-all`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">{config.icon}</div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-white">{member.name}</h3>
                          <p className="text-sm text-slate-300 mt-1">{config.name}</p>
                          {member.bio && (
                            <p className="text-xs text-slate-400 mt-2 italic">{member.bio}</p>
                          )}
                          {member.joinedAt && (
                            <p className="text-xs text-slate-500 mt-2">
                              انضم: {new Date(member.joinedAt).toLocaleDateString("ar-SA")}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Alliances Section */}
        {alliances && alliances.length > 0 && (
          <div className="mt-16 pt-16 border-t border-red-900">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-red-500 mb-2 flex items-center gap-2">
                <Shield size={32} />
                التحالفات والعلاقات الدبلوماسية
              </h2>
              <p className="text-slate-400">التحالفات النشطة والعلاقات الدبلوماسية</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {alliances.map((alliance) => (
                <Card
                  key={alliance.id}
                  className="border-2 border-blue-600 bg-blue-950 p-6 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-bold text-blue-300">{alliance.name}</h3>
                    <span className="text-xs font-semibold bg-blue-600 text-white px-3 py-1 rounded">
                      {alliance.status === "active" && "🟢 نشط"}
                      {alliance.status === "peace_treaty" && "🤝 معاهدة سلام"}
                      {alliance.status === "war" && "⚔️ حرب"}
                    </span>
                  </div>
                  {alliance.description && (
                    <p className="text-slate-300 text-sm">{alliance.description}</p>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="mt-16 pt-16 border-t border-red-900">
          <h2 className="text-3xl font-bold text-red-500 mb-8 flex items-center gap-2">
            <Users size={32} />
            إحصائيات الاتحاد
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {hierarchyOrder.map((role) => {
              const count = hierarchy?.[role]?.length || 0;
              const config = roleConfig[role];
              return (
                <Card
                  key={role}
                  className={`${config.bgColor} border-2 ${config.borderColor} p-6 text-center`}
                >
                  <div className="text-3xl mb-2">{config.icon}</div>
                  <div className="text-2xl font-bold text-white">{count}</div>
                  <div className="text-xs text-slate-400 mt-2">{config.name}</div>
                </Card>
              );
            })}
          </div>

          <div className="mt-8 bg-slate-950 border-2 border-red-900 rounded-lg p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div>
                <div className="text-3xl font-bold text-red-500">
                  {hierarchy ? Object.values(hierarchy).flat().length : 0}
                </div>
                <div className="text-slate-400 text-sm">إجمالي الأعضاء</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-blue-500">
                  {alliances?.length || 0}
                </div>
                <div className="text-slate-400 text-sm">التحالفات النشطة</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-yellow-500">
                  {hierarchy?.commander?.length || 0}
                </div>
                <div className="text-slate-400 text-sm">القادة</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

