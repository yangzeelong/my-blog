(function () {
  if (!window.CMS || !window.createClass || !window.h) return;

  var PostPreview = window.createClass({
    render: function () {
      var entry = this.props.entry;
      var title = entry.getIn(["data", "title"]) || "未命名文章";
      var description = entry.getIn(["data", "description"]);
      var date = entry.getIn(["data", "date"]);

      return window.h(
        "article",
        { className: "cms-preview-article" },
        window.h(
          "header",
          { className: "cms-preview-header" },
          window.h("p", { className: "cms-preview-eyebrow" }, date || "文章预览"),
          window.h("h1", {}, title),
          description ? window.h("p", { className: "cms-preview-description" }, description) : null
        ),
        window.h("div", { className: "cms-preview-content" }, this.props.widgetFor("body"))
      );
    }
  });

  window.CMS.registerPreviewStyle("/my-blog/admin/preview.css");
  window.CMS.registerPreviewTemplate("posts", PostPreview);
})();
